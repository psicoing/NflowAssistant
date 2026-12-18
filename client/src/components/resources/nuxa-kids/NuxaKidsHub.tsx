import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useLanguageContext } from "@/components/LanguageProvider";
import {
  kidsCopy,
  readingExercises,
  type AgeBand,
  type KidsLang,
  type ReadingSkillId,
} from "./nuxa-kids-data";

type ProfileTab = "kids" | "parents" | "professionals";

const SPEECH_LOCALE: Record<KidsLang, string> = {
  es: "es-ES",
  en: "en-US",
  fr: "fr-FR",
};

export function NuxaKidsHub({ onBack }: { onBack: () => void }) {
  const { currentLanguage } = useLanguageContext();
  const lang: KidsLang =
    currentLanguage === "en" || currentLanguage === "fr" ? currentLanguage : "es";
  const t = kidsCopy[lang];

  const [profile, setProfile] = useState<ProfileTab>("kids");
  const [ageBand, setAgeBand] = useState<AgeBand>("5-7");
  const [skillFilter, setSkillFilter] = useState<ReadingSkillId | "all">("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [attemptedIds, setAttemptedIds] = useState<Record<string, boolean>>({});
  const [practicedSkills, setPracticedSkills] = useState<ReadingSkillId[]>([]);
  const [showParentTip, setShowParentTip] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const exercises = useMemo(() => {
    const byAge = readingExercises[lang].filter((ex) => ex.ageBand === ageBand);
    if (skillFilter === "all") return byAge;
    return byAge.filter((ex) => ex.skill === skillFilter);
  }, [lang, ageBand, skillFilter]);

  const availableSkillsForAge = useMemo(() => {
    const set = new Set<ReadingSkillId>();
    readingExercises[lang]
      .filter((ex) => ex.ageBand === ageBand)
      .forEach((ex) => set.add(ex.skill));
    return Array.from(set);
  }, [lang, ageBand]);

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const resetProgress = (nextAge?: AgeBand, nextSkill?: ReadingSkillId | "all") => {
    stopSpeech();
    if (nextAge) setAgeBand(nextAge);
    if (nextSkill !== undefined) setSkillFilter(nextSkill);
    setCurrentIndex(0);
    setSelectedOption(null);
    setChecked(false);
    setFirstTryScore(0);
    setAttemptedIds({});
    setPracticedSkills([]);
    setShowParentTip(false);
    setSessionCompleted(false);
  };

  // Reset cleanly when language changes
  useEffect(() => {
    resetProgress(ageBand, "all");
  }, [lang]);

  const currentExercise = exercises[currentIndex];
  const isCorrect =
    checked && currentExercise && selectedOption === currentExercise.correctIndex;

  const handleSpeak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALE[lang];
    utterance.rate = ageBand === "5-7" ? 0.9 : 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCheck = () => {
    if (!currentExercise || selectedOption === null) return;
    setChecked(true);
    const alreadyTried = Boolean(attemptedIds[currentExercise.id]);
    if (!alreadyTried) {
      setAttemptedIds((prev) => ({ ...prev, [currentExercise.id]: true }));
      if (selectedOption === currentExercise.correctIndex) {
        setFirstTryScore((prev) => prev + 1);
      }
      setPracticedSkills((prev) =>
        prev.includes(currentExercise.skill) ? prev : [...prev, currentExercise.skill],
      );
    }
  };

  const handleRetry = () => {
    setSelectedOption(null);
    setChecked(false);
  };

  const handleNext = () => {
    stopSpeech();
    if (currentIndex + 1 < exercises.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setChecked(false);
      setShowParentTip(false);
    } else {
      setSessionCompleted(true);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
      {/* Top back bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[#c8dcd2] bg-white px-4 py-2 text-sm font-semibold text-[#1b4a48] transition-colors hover:bg-[#edf5ef] cursor-pointer"
          data-testid="button-nuxa-kids-back"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.backToResources}
        </button>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4a6b65]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f4ee] px-3 py-1 text-[#174f50]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t.freeTag}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef6e4] px-3 py-1 text-[#7a5411]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.noDataTag}
          </span>
        </div>
      </div>

      {/* NUXA KIDS Hero Header */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-[#c9e1d5] bg-gradient-to-br from-[#eef9f4] via-[#f7fbf5] to-[#fff8eb] p-6 shadow-sm sm:p-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#96cbb2] bg-white/85 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#175553]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {t.badge}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#143d3c] sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-1.5 text-lg font-medium text-[#2c665f] sm:text-xl">
            {t.subtitle}
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4b6763] sm:text-base">
            {t.description}
          </p>
        </div>

        {/* 3 Visual Profile Tabs: Niños / Padres / Profesionales */}
        <div
          className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
          role="tablist"
          aria-label="NUXA KIDS profiles"
        >
          <button
            type="button"
            role="tab"
            aria-selected={profile === "kids"}
            onClick={() => setProfile("kids")}
            data-testid="tab-kids-profile"
            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
              profile === "kids"
                ? "border-[#174f50] bg-[#174f50] text-white shadow-md"
                : "border-[#cfe3d9] bg-white/90 text-[#184342] hover:border-[#8bc1a8]"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                profile === "kids" ? "bg-white/15 text-[#d6e69a]" : "bg-[#e7f4ee] text-[#175553]"
              }`}
            >
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold">{t.profiles.kids.label}</span>
              <span
                className={`block text-xs ${
                  profile === "kids" ? "text-[#cfe6db]" : "text-[#58746f]"
                }`}
              >
                {t.profiles.kids.hint}
              </span>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={profile === "parents"}
            onClick={() => {
              stopSpeech();
              setProfile("parents");
            }}
            data-testid="tab-parents-profile"
            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
              profile === "parents"
                ? "border-[#b97a1f] bg-[#8f5b10] text-white shadow-md"
                : "border-[#eadbc2] bg-white/90 text-[#4d3716] hover:border-[#d7b47c]"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                profile === "parents" ? "bg-white/15 text-[#fde6b0]" : "bg-[#fef3dc] text-[#9b6414]"
              }`}
            >
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold">{t.profiles.parents.label}</span>
              <span
                className={`block text-xs ${
                  profile === "parents" ? "text-[#f7e2be]" : "text-[#785e38]"
                }`}
              >
                {t.profiles.parents.hint}
              </span>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={profile === "professionals"}
            onClick={() => {
              stopSpeech();
              setProfile("professionals");
            }}
            data-testid="tab-professionals-profile"
            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
              profile === "professionals"
                ? "border-[#31487a] bg-[#22355c] text-white shadow-md"
                : "border-[#d1daea] bg-white/90 text-[#22355c] hover:border-[#9eb1d6]"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                profile === "professionals"
                  ? "bg-white/15 text-[#b9d2ff]"
                  : "bg-[#eaf0fb] text-[#2c467a]"
              }`}
            >
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-bold">{t.profiles.professionals.label}</span>
              <span
                className={`block text-xs ${
                  profile === "professionals" ? "text-[#cddbf5]" : "text-[#546685]"
                }`}
              >
                {t.profiles.professionals.hint}
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* PROFILE 1: NIÑOS — COMPRENSIÓN LECTORA (Fase 2) */}
      {profile === "kids" && (
        <section className="mt-8 space-y-6" aria-labelledby="nuxa-kids-reading-title">
          <div className="rounded-[1.5rem] border border-[#d0e2d8] bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#2f6f62]">
                  <Brain className="h-4 w-4" aria-hidden="true" />
                  {t.readingModuleEyebrow}
                </div>
                <h2
                  id="nuxa-kids-reading-title"
                  className="mt-1 text-2xl font-bold text-[#153e3d]"
                >
                  {t.readingModuleTitle}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-[#526d69]">
                  {t.readingModuleSubtitle}
                </p>
              </div>
            </div>

            {/* Age band selector */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#55746d]">
                {t.ageLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {(["5-7", "8-10", "11-13"] as AgeBand[]).map((band) => {
                  const selected = ageBand === band;
                  return (
                    <button
                      key={band}
                      type="button"
                      onClick={() => resetProgress(band, "all")}
                      data-testid={`age-band-${band}`}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                        selected
                          ? "border-[#174f50] bg-[#174f50] text-white shadow-xs"
                          : "border-[#cce0d5] bg-[#f5faf7] text-[#1f4e4c] hover:border-[#86bba3]"
                      }`}
                    >
                      {t.ageBands[band].label}{" "}
                      <span className={selected ? "text-[#cfe6db]" : "text-[#5a7973]"}>
                        · {t.ageBands[band].stage}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Psycholinguistic skill filter */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => resetProgress(ageBand, "all")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  skillFilter === "all"
                    ? "bg-[#e3f2ea] text-[#144745] ring-1 ring-[#78b398]"
                    : "bg-[#f4f7f5] text-[#58726d] hover:bg-[#eaf2ed]"
                }`}
              >
                {t.allSkillsLabel}
              </button>
              {availableSkillsForAge.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => resetProgress(ageBand, skill)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    skillFilter === skill
                      ? "bg-[#e3f2ea] text-[#144745] ring-1 ring-[#78b398]"
                      : "bg-[#f4f7f5] text-[#58726d] hover:bg-[#eaf2ed]"
                  }`}
                >
                  {t.skills[skill]}
                </button>
              ))}
            </div>

            {/* Interactive Exercise Player */}
            <div className="mt-6 rounded-2xl border border-[#d6e7de] bg-[#f9fcf9] p-5 sm:p-6">
              {sessionCompleted ? (
                <div className="py-4 text-center" data-testid="nuxa-kids-session-complete">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e3f4ea] text-[#1b6953]">
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-2xl font-bold text-[#153e3d]">
                    {t.sessionCompleteTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#4e6b67]">
                    {t.sessionCompleteSubtitle}
                  </p>

                  <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-[#b9dac8] bg-white px-5 py-2 text-sm font-bold text-[#174f50]">
                    {t.correctLabel}: {firstTryScore} / {exercises.length}
                  </div>

                  {practicedSkills.length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#58766f]">
                        {t.practicedSkillsLabel}
                      </p>
                      <div className="mt-2 flex flex-wrap justify-center gap-2">
                        {practicedSkills.map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-[#e8f5ee] px-3 py-1 text-xs font-semibold text-[#1b524d]"
                          >
                            {t.skills[s]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => resetProgress(ageBand, skillFilter)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#174f50] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#113d3e] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    {t.restartSession}
                  </button>
                </div>
              ) : currentExercise ? (
                <div data-testid="nuxa-kids-exercise-card">
                  {/* Progress header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4f2eb] px-3 py-1 text-xs font-bold text-[#175553]">
                      {t.skills[currentExercise.skill]}
                    </span>
                    <span className="text-xs font-semibold text-[#56746e]">
                      {t.questionProgress} {currentIndex + 1} / {exercises.length}
                    </span>
                  </div>

                  {/* Visual progress bar */}
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#dfece5]">
                    <div
                      className="h-full rounded-full bg-[#2c7a6b] transition-all duration-300"
                      style={{
                        width: `${((currentIndex + (isCorrect ? 1 : 0)) / exercises.length) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Optional audio button for auditory exercises */}
                  {currentExercise.hasAudio && currentExercise.audioText && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => handleSpeak(currentExercise.audioText!)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#8dc4ab] bg-white px-4 py-2 text-xs font-bold text-[#174f50] shadow-2xs transition-colors hover:bg-[#ebf6f0] cursor-pointer"
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="h-4 w-4" aria-hidden="true" />
                            {t.stopAudioButton}
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                            {t.listenButton}
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Passage */}
                  {currentExercise.passage && (
                    <blockquote className="mt-4 rounded-xl border border-[#d6e6de] bg-white p-4 text-base leading-relaxed text-[#1a403f] sm:text-lg">
                      {currentExercise.passage}
                    </blockquote>
                  )}

                  {/* Question */}
                  <h3 className="mt-5 text-lg font-bold text-[#143c3b] sm:text-xl">
                    {currentExercise.question}
                  </h3>

                  {/* Options */}
                  <div className="mt-4 grid gap-2.5">
                    {currentExercise.options.map((opt, idx) => {
                      const isSelected = selectedOption === idx;
                      const showRight = checked && idx === currentExercise.correctIndex;
                      const showWrong =
                        checked && isSelected && idx !== currentExercise.correctIndex;

                      let btnStyle =
                        "border-[#cfe0d7] bg-white text-[#1a4342] hover:border-[#6eb096] hover:bg-[#f2faf5]";
                      if (showRight) {
                        btnStyle =
                          "border-[#22805e] bg-[#e6f7ef] text-[#114a36] ring-1 ring-[#22805e]";
                      } else if (showWrong) {
                        btnStyle =
                          "border-[#d9822b] bg-[#fff5e8] text-[#7c430c] ring-1 ring-[#d9822b]";
                      } else if (isSelected) {
                        btnStyle =
                          "border-[#174f50] bg-[#eaf5f0] text-[#123d3e] ring-1 ring-[#174f50]";
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={checked}
                          onClick={() => setSelectedOption(idx)}
                          data-testid={`kids-option-${idx}`}
                          className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all sm:text-base ${btnStyle} ${
                            checked ? "cursor-default" : "cursor-pointer"
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/25 text-xs font-bold">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback */}
                  {checked && (
                    <div
                      className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${
                        isCorrect
                          ? "border-[#9fd5bd] bg-[#ebf8f1] text-[#164b39]"
                          : "border-[#efc796] bg-[#fff8ee] text-[#774811]"
                      }`}
                    >
                      <p className="font-semibold">
                        {isCorrect
                          ? currentExercise.feedbackCorrect
                          : currentExercise.feedbackTryAgain}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setShowParentTip((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55746e] underline-offset-4 hover:text-[#174f50] hover:underline cursor-pointer"
                    >
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      {t.parentNoteToggle}
                    </button>

                    <div className="flex items-center gap-2">
                      {!checked ? (
                        <button
                          type="button"
                          disabled={selectedOption === null}
                          onClick={handleCheck}
                          data-testid="button-kids-check"
                          className="inline-flex items-center gap-2 rounded-full bg-[#174f50] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103d3f] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                        >
                          {t.checkAnswer}
                        </button>
                      ) : !isCorrect ? (
                        <button
                          type="button"
                          onClick={handleRetry}
                          className="inline-flex items-center gap-2 rounded-full border border-[#d09b52] bg-white px-5 py-2.5 text-sm font-semibold text-[#7b4c0d] transition-colors hover:bg-[#fff6e9] cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          {t.retryExercise}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleNext}
                          data-testid="button-kids-next"
                          className="inline-flex items-center gap-2 rounded-full bg-[#174f50] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#103d3f] cursor-pointer"
                        >
                          {t.nextExercise}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Collapsible Parent Guidance Note */}
                  {showParentTip && (
                    <div className="mt-4 rounded-xl border border-[#ebd8b7] bg-[#fffaf0] p-4 text-xs leading-relaxed text-[#6b4d1b] sm:text-sm">
                      <strong className="block font-semibold text-[#5b3e0d]">
                        {t.parentNoteToggle}
                      </strong>
                      <p className="mt-1">{currentExercise.parentTip}</p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          {/* Phase 4 Math Preview Card */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-dashed border-[#c7dbd1] bg-[#f7faf8] p-5 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f1ed] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#3d645c]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                {t.mathComingBadge}
              </span>
              <h3 className="mt-2 text-lg font-bold text-[#194443]">{t.mathComingTitle}</h3>
              <p className="mt-1 max-w-2xl text-sm text-[#546e6a]">{t.mathComingDesc}</p>
            </div>
          </div>
        </section>
      )}

      {/* PROFILE 2: PADRES */}
      {profile === "parents" && (
        <section className="mt-8 rounded-[1.5rem] border border-[#ebd9ba] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3dc] px-3 py-1 text-xs font-bold text-[#8a5710]">
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
            {t.parentsTab.badge}
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#3f2c0d]">{t.parentsTab.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#6b5330] sm:text-base">
            {t.parentsTab.intro}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {t.parentsTab.cards.map((card) => (
              <article
                key={card.title}
                className="rounded-2xl border border-[#f0e2c8] bg-[#fffbf2] p-4"
              >
                <h3 className="text-base font-bold text-[#4a3411]">{card.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6f5732]">{card.text}</p>
              </article>
            ))}
          </div>

          <aside className="mt-6 rounded-2xl border border-[#d6e4dc] bg-[#f4f9f6] p-4">
            <p className="text-sm font-bold text-[#174645]">{t.parentsTab.boundaryTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4f6b67] sm:text-sm">
              {t.parentsTab.boundaryText}
            </p>
          </aside>
        </section>
      )}

      {/* PROFILE 3: PROFESIONALES */}
      {profile === "professionals" && (
        <section className="mt-8 rounded-[1.5rem] border border-[#cfd9ec] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf0fb] px-3 py-1 text-xs font-bold text-[#253c6c]">
            <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
            {t.professionalsTab.badge}
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#1c2f56]">{t.professionalsTab.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4b5e80] sm:text-base">
            {t.professionalsTab.intro}
          </p>

          <ul className="mt-5 space-y-2.5">
            {t.professionalsTab.items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-[#e1e8f5] bg-[#f7f9fd] px-4 py-3 text-sm text-[#243963]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#315599]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <aside className="mt-6 rounded-2xl border border-[#cfd9ec] bg-[#eef3fb] p-4">
            <p className="text-sm font-bold text-[#1c2f56]">{t.professionalsTab.boundaryTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#455a80] sm:text-sm">
              {t.professionalsTab.boundaryText}
            </p>
          </aside>
        </section>
      )}
    </main>
  );
}
