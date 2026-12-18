"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import {
  getReadingType,
  readingQuestions,
  type QuizAnswer,
} from "@/lib/readingQuiz";

const primaryButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#344941] px-5 text-sm font-medium text-white enabled:hover:bg-[#263b33] disabled:cursor-default disabled:opacity-45";

export default function ReadingQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const question = readingQuestions[step];
  const total = readingQuestions.length;
  const selected = answers[step];
  const lastQuestion = step === total - 1;

  useEffect(() => {
    if (step >= 0) headingRef.current?.focus();
  }, [step]);

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected === undefined) return;
    if (!lastQuestion) {
      setStep(step + 1);
      return;
    }
    const result = getReadingType(answers);
    if (result) router.push(`/reading-quiz/result/${result.slug}`);
  }

  return (
    <div className="mx-auto max-w-190 px-3 pt-8 pb-16 text-[#293630] sm:px-6 sm:pt-14 sm:pb-24">
      {question ? (
        <form
          onSubmit={advance}
          aria-labelledby="quiz-question"
          className="rounded-xl border border-[#dedacf] bg-[#fcfaf5] p-5 sm:p-9"
        >
          <div className="flex items-center justify-between gap-4 text-sm text-[#526158]">
            <span>読書タイプ診断</span>
            <span className="tabular-nums">
              {step + 1} / {total}問
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="質問の進み具合"
            aria-valuenow={step + 1}
            aria-valuemin={0}
            aria-valuemax={total}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e8e3d7]"
          >
            <div
              className="h-full rounded-full bg-[#5d7c69] motion-safe:transition-[width]"
              style={{ width: `${((step + 1) / total) * 100}%` }}
            />
          </div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            id="quiz-question"
            className="mt-7 scroll-mt-24 font-serif-jp text-[clamp(1.35rem,4vw,1.85rem)] leading-relaxed font-semibold outline-none"
          >
            {question.title}
          </h1>
          <fieldset key={step} className="mt-5 grid gap-3">
            <legend className="sr-only">自分に近い答えをひとつ選ぶ</legend>
            {question.options.map(({ label, value }) => (
              <label
                key={value}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-[#dedacf] bg-white px-4 py-3 text-sm leading-6 transition-colors hover:border-[#84988a] has-checked:border-[#5d7c69] has-checked:bg-[#edf1e8] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#526d5a]"
              >
                <input
                  type="radio"
                  name="reading-quiz-answer"
                  value={value}
                  checked={selected === value}
                  onChange={() => {
                    const nextAnswers = [...answers];
                    nextAnswers[step] = value;
                    setAnswers(nextAnswers);
                  }}
                  className="size-4 shrink-0 accent-[#40584e]"
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#dedacf] pt-4">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex min-h-12 items-center gap-2 rounded-sm text-sm text-[#43584e] hover:underline"
            >
              <RiArrowLeftLine aria-hidden="true" />
              戻る
            </button>
            <button
              type="submit"
              disabled={selected === undefined}
              className={primaryButton}
            >
              {lastQuestion ? "結果を見る" : "次へ"}
              <RiArrowRightLine aria-hidden="true" />
            </button>
          </div>
        </form>
      ) : (
        <section className="rounded-xl border border-[#dedacf] bg-[#fcfaf5] px-5 py-6 sm:px-9 sm:py-9">
          <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_10rem] sm:gap-6">
            <div>
              <h1 className="font-serif-jp text-[clamp(1.8rem,6vw,2.5rem)] leading-snug font-semibold tracking-[-0.035em]">
                読書タイプ診断
              </h1>
              <p className="mt-4 max-w-105 text-sm leading-7 text-[#526158] sm:text-base sm:leading-8">
                本の選び方、読むペース、読んだあとの楽しみ方。{total}
                問に答えると、8つの中からあなたに近い読書タイプが分かります。
              </p>
            </div>
            <Image
              src="/loose-checklist.png"
              alt=""
              width={160}
              height={160}
              className="mx-auto size-32 object-contain sm:size-40"
              preload
            />
          </div>
          <div className="mt-3 flex justify-end border-t border-[#dedacf] pt-4 sm:mt-5">
            <button
              type="button"
              className={primaryButton}
              onClick={() => setStep(0)}
            >
              診断をはじめる
              <RiArrowRightLine aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
