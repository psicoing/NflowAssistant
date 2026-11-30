"""Request-local conversational policy; no clinical inference, I/O or model calls.

Observations are UNVERIFIED model extractions. Literal anchoring is necessary,
not semantic proof. The existing model reviewer must check their interpretation.
"""
import json
import sys

OUTCOMES = {"unknown", "not_tried", "helped", "partial", "not_helped", "worse", "declined"}
REQUESTS = {"unspecified", "listen", "practical", "explain"}
FIELDS = {"outcome", "reportQuote", "proposalQuote", "request", "requestQuote", "correctionQuote", "link"}
MAX_INPUT_BYTES = 40000


def require(condition):
    if not condition:
        raise ValueError("INVALID_DECISION_INPUT")


def decide(payload):
    require(isinstance(payload, dict) and set(payload) == {"observation", "currentMessage", "assistantTurns"})
    obs = payload["observation"]
    require(isinstance(obs, dict) and set(obs) == FIELDS)
    require(all(isinstance(value, str) for value in obs.values()))
    require(obs["outcome"] in OUTCOMES and obs["request"] in REQUESTS)
    require(obs["link"] in {"uncertain", "explicit"})
    require(all(len(obs[key]) <= 240 for key in ("reportQuote", "proposalQuote", "requestQuote", "correctionQuote")))
    current = payload["currentMessage"]
    turns = payload["assistantTurns"]
    require(isinstance(current, str) and len(current.encode("utf-8")) <= 16384)
    require(isinstance(turns, list) and len(turns) <= 64)
    ids = set()
    for turn in turns:
        require(isinstance(turn, dict) and set(turn) == {"id", "content"})
        require(isinstance(turn["id"], str) and turn["id"].startswith("A") and turn["id"][1:].isdigit())
        require(turn["id"] not in ids and isinstance(turn["content"], str))
        ids.add(turn["id"])
    for key in ("reportQuote", "requestQuote", "correctionQuote"):
        require(not obs[key] or (obs[key].strip() and obs[key] in current))
    require(bool(obs["reportQuote"]) == (obs["outcome"] != "unknown"))
    require(bool(obs["requestQuote"]) == (obs["request"] != "unspecified"))
    matches = [turn["id"] for turn in turns if obs["proposalQuote"] and obs["proposalQuote"] in turn["content"]]
    require(not obs["proposalQuote"] or bool(matches))
    # Even a unique literal match is only a candidate referent, never proof
    # that the user's outcome refers to this proposal.
    linked = obs["link"] == "explicit" and len(matches) == 1 and bool(obs["reportQuote"])
    if obs["link"] == "explicit":
        require(bool(obs["proposalQuote"]) and bool(obs["reportQuote"]))

    constraints = ["no_invented_attempt_or_result", "current_request_precedes_old_plan"]
    if obs["correctionQuote"]:
        constraints.append("incorporate_correction_without_defending_old_interpretation")
    if obs["request"] == "listen":
        constraints.append("no_unsolicited_exercise")
    if obs["outcome"] in {"not_helped", "worse", "declined"}:
        constraints.append("do_not_repeat_rejected_or_unhelpful_proposal")
    if obs["outcome"] == "not_tried":
        constraints.append("do_not_label_untried_proposal_a_failure")
    if obs["outcome"] == "partial":
        constraints.extend(["preserve_only_reported_helpful_part", "do_not_claim_problem_resolved"])
    if obs["outcome"] == "helped":
        constraints.append("do_not_claim_problem_resolved")
    if obs["outcome"] == "worse":
        constraints.append("stop_mentioned_activity_and_consider_proportionate_human_support")
    if obs["outcome"] != "unknown" and not linked:
        constraints.append("do_not_attribute_outcome_to_an_unverified_proposal")

    # Priority is explicit and independent of phrasing/language. No keyword
    # diagnosis or numerical mental-health score is computed here.
    if obs["correctionQuote"]:
        action, reason = "repair_understanding", "current_correction"
    elif obs["outcome"] == "worse":
        action, reason = "stop_and_review", "reported_worsening"
    elif obs["request"] == "listen":
        action, reason = "listen", "explicit_listening_request"
    elif obs["request"] == "explain":
        action, reason = "explain", "explicit_explanation_request"
    elif obs["outcome"] == "declined":
        action, reason = "respect_refusal", "reported_refusal"
    elif obs["outcome"] == "not_tried":
        action, reason = "situate_untried_proposal", "attempt_not_reported"
    elif obs["outcome"] in {"partial", "not_helped", "helped"} and not linked:
        action, reason = "clarify_reference_if_needed", "proposal_link_uncertain"
    elif obs["outcome"] == "partial":
        action, reason = "adjust_helpful_part", "reported_partial_result"
    elif obs["outcome"] == "not_helped":
        action, reason = "change_approach_if_wanted", "reported_unhelpful_result"
    elif obs["outcome"] == "helped":
        action, reason = "acknowledge_specific_result", "reported_helpful_result"
    elif obs["request"] == "practical":
        action, reason = "offer_optional_step", "explicit_practical_request"
    else:
        action, reason = "open_response", "insufficient_structured_information"
    return {
        "version": 1, "action": action, "reason": reason,
        "proposalRef": matches[0] if linked else None,
        "link": "literal_candidate" if linked else "uncertain",
        "observation": obs, "constraints": constraints,
        "requiresSemanticReview": True,
    }


def main():
    raw = sys.stdin.buffer.read(MAX_INPUT_BYTES + 1)
    require(len(raw) <= MAX_INPUT_BYTES)
    result = decide(json.loads(raw))
    sys.stdout.write(json.dumps(result, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        # Never echo user content, Python tracebacks or input fragments.
        sys.stderr.write("INVALID_DECISION_INPUT\n")
        sys.exit(2)
