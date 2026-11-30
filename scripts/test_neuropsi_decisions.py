"""Offline policy tests. They do not evaluate a model's semantic extraction."""
import copy
import importlib.util
import pathlib
import subprocess
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
WORKER = ROOT / "server/neuropsi/decision_engine.py"
spec = importlib.util.spec_from_file_location("decision_engine", WORKER)
engine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(engine)


def payload(outcome="unknown", request="unspecified", linked=True):
    return {
        "currentMessage": "No me entendiste. Lo probé y no ayudó. Solo quiero que me escuches.",
        "assistantTurns": [{"id": "A2", "content": "Puedes preparar una frase en una tarjeta."}],
        "observation": {
            "outcome": outcome, "reportQuote": "" if outcome == "unknown" else "Lo probé y no ayudó.",
            "proposalQuote": "preparar una frase en una tarjeta." if outcome != "unknown" and linked else "",
            "request": request, "requestQuote": "" if request == "unspecified" else "Solo quiero que me escuches.",
            "correctionQuote": "", "link": "explicit" if outcome != "unknown" and linked else "uncertain",
        },
    }


class DecisionTests(unittest.TestCase):
    def test_outcome_transitions(self):
        expected = {
            "unknown": "open_response", "not_tried": "situate_untried_proposal",
            "helped": "acknowledge_specific_result", "partial": "adjust_helpful_part",
            "not_helped": "change_approach_if_wanted", "worse": "stop_and_review",
            "declined": "respect_refusal",
        }
        # Synthetic enum inputs test routing, NOT semantic truth of these labels.
        for outcome, action in expected.items():
            with self.subTest(outcome=outcome):
                result = engine.decide(payload(outcome))
                self.assertEqual(result["action"], action)
                self.assertTrue(result["requiresSemanticReview"])

    def test_request_priorities(self):
        self.assertEqual(engine.decide(payload("not_helped", "listen"))["action"], "listen")
        self.assertEqual(engine.decide(payload("unknown", "practical"))["action"], "offer_optional_step")
        self.assertEqual(engine.decide(payload("partial", "explain"))["action"], "explain")
        self.assertEqual(engine.decide(payload("worse", "listen"))["action"], "stop_and_review")
        corrected = payload("not_helped", "listen")
        corrected["observation"]["correctionQuote"] = "No me entendiste."
        plan = engine.decide(corrected)
        self.assertEqual(plan["action"], "repair_understanding")
        self.assertIn("no_unsolicited_exercise", plan["constraints"])

    def test_uncertain_references(self):
        item = payload("not_helped", linked=False)
        self.assertEqual(engine.decide(item)["action"], "clarify_reference_if_needed")
        self.assertIsNone(engine.decide(item)["proposalRef"])
        self.assertEqual(engine.decide(payload("not_helped", "listen", linked=False))["action"], "listen")
        duplicate = payload("partial")
        duplicate["assistantTurns"].append({"id": "A4", "content": duplicate["assistantTurns"][0]["content"]})
        self.assertEqual(engine.decide(duplicate)["link"], "uncertain")
        self.assertIsNone(engine.decide(duplicate)["proposalRef"])

    def test_constraints(self):
        for status in ("not_helped", "declined", "worse"):
            self.assertIn("do_not_repeat_rejected_or_unhelpful_proposal", engine.decide(payload(status))["constraints"])
        self.assertIn("do_not_label_untried_proposal_a_failure", engine.decide(payload("not_tried"))["constraints"])
        partial = engine.decide(payload("partial"))
        self.assertIn("preserve_only_reported_helpful_part", partial["constraints"])
        self.assertIn("do_not_claim_problem_resolved", partial["constraints"])

    def test_source_and_schema_failures(self):
        for field, value in [
            ("reportQuote", "Esto nunca se dijo"),
            ("requestQuote", "Inventa una petición"),
            ("correctionQuote", "Una corrección ausente"),
            ("proposalQuote", "Una propuesta inexistente"),
            ("outcome", "diagnosed"),
            ("link", "certain"),
        ]:
            item = payload("not_helped")
            item["observation"][field] = value
            with self.subTest(field=field), self.assertRaises(ValueError):
                engine.decide(item)
        bad = payload()
        bad["observation"]["diagnosis"] = "not permitted"
        with self.assertRaises(ValueError):
            engine.decide(bad)
        bad = payload("not_helped")
        bad["observation"]["reportQuote"] = ""
        with self.assertRaises(ValueError):
            engine.decide(bad)

    def test_multilingual_quotes_are_not_keyword_classifiers(self):
        for text in ("Je ne l’ai pas essayé.", "I have not tried it.", "まだ試していません。", "还没有试过。"):
            item = payload("not_tried", linked=False)
            item["currentMessage"] = text
            item["observation"]["reportQuote"] = text
            self.assertEqual(engine.decide(item)["action"], "situate_untried_proposal")

    def test_no_cross_request_state_or_mutation(self):
        item = payload("not_helped")
        before = copy.deepcopy(item)
        engine.decide(item)
        self.assertEqual(item, before)
        self.assertEqual(engine.decide(payload())["action"], "open_response")

    def test_process_rejects_input_without_echoing_it(self):
        for data in (b'{"private":"SYNTHETIC_PRIVATE_SENTINEL"', b"x" * 40001):
            result = subprocess.run([sys.executable, "-I", "-B", str(WORKER)], input=data, capture_output=True, timeout=2)
            self.assertEqual(result.returncode, 2)
            self.assertEqual(result.stdout, b"")
            self.assertEqual(result.stderr, b"INVALID_DECISION_INPUT\n")


if __name__ == "__main__":
    unittest.main()
