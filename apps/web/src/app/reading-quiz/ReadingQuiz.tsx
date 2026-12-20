"use client";

import BookshopCat from "@/components/ui/BookshopCat";
import { watchingCat } from "./WatchingCat";
import "./quiz.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import {
  getReadingType,
  readingQuestions,
  readingTypes,
  type QuizAnswer,
} from "@/lib/readingQuiz";

function StarTrail({ step, answered }: { step: number; answered: boolean }) {
  const total = readingQuestions.length;
  const stars = readingQuestions.map((_, i) => ({
    x: 16 + (528 * i) / (total - 1),
    y: 29 + 11 * Math.sin(i * 1.5) + 5 * Math.cos(i * 2.7),
  }));

  return (
    <header className="star-trail">
      <div>
        <span>読書タイプ診断</span>
        <strong>
          {step + 1} / {total} 問
        </strong>
      </div>
      <div
        role="progressbar"
        aria-label="質問の進み具合"
        aria-valuenow={step + 1}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <svg viewBox="0 0 560 62" aria-hidden="true">
          <polyline
            points={stars.map(({ x, y }) => x + "," + y).join(" ")}
            fill="none"
            stroke="#719293"
            strokeWidth="1.6"
          />
          {stars.map(({ x, y }, i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {step === i && (
                <circle
                  r="14"
                  stroke="#f6d594"
                  strokeWidth="2"
                  fill="#123642"
                />
              )}
              <path
                className={i === step && answered ? "lit-star" : undefined}
                fill={
                  i < step || (i === step && answered)
                    ? "#ffda8a"
                    : i === step
                      ? "#fff7df"
                      : "#94afac"
                }
                d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11"
              />
            </g>
          ))}
        </svg>
        <svg className="quiz-lake" viewBox="0 0 560 82" aria-hidden="true">
          <path
            fill="#497368"
            d="M0 65Q60 20 120 57Q170 18 261 67Q387 7 452 55Q526 24 560 59V70H0Z"
          />
          <path
            fill="#214e4d"
            d="M0 67Q52 39 138 60Q206 42 273 68Q379 38 417 58Q486 18 560 66V72H0Z"
          />
          <path
            d="M0 69h560M18 76h87m35 1h53m190 0h61m42-1h58"
            stroke="#81a49b"
          />
          <path
            fill="#f6d594"
            d="M471 4a16 16 0 1 0 19 21Q469 27 471 4M500 9q1 8 6 9-5 1-6 9-1-8-6-9 5-1 6-9"
          />
          <g
            className="quiz-boat"
            style={{ transform: `translateX(${(step * 462) / (total - 1)}px)` }}
          >
            <path d="M45 6V56" stroke="#fff2d1" strokeWidth="2" />
            <path fill="#fff2d1" d="M50 15v39h39Z" />
            <path fill="#d36b3e" d="M45 4l19 5-19 6Z" />
            <g transform="translate(100 -10) scale(-.33 .33)">{watchingCat}</g>
            <path fill="#f6cf84" d="M2 55q50 6 94 0L81 69H17Z" />
            <path stroke="#f6cf84" strokeWidth="2" d="M12 73h60m-44 5h60" />
          </g>
        </svg>
      </div>
    </header>
  );
}

export default function ReadingQuiz() {
  const router = useRouter();
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const returning = useRef(false);
  const startRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const question = readingQuestions[step];
  const total = readingQuestions.length;
  const selected = answers[step];
  const lastQuestion = step === total - 1;

  useEffect(() => {
    if (step >= 0) headingRef.current?.focus();
    else if (returning.current) startRef.current?.focus();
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
    <div className="quiz-page">
      {question ? (
        <form
          className="quiz-sheet"
          onSubmit={advance}
          aria-labelledby="quiz-question"
        >
          <StarTrail step={step} answered={selected !== undefined} />
          <div className="quiz-body">
            <h1 ref={headingRef} tabIndex={-1} id="quiz-question">
              <span className="sr-only">第{step + 1}問　</span>
              {question.title}
            </h1>
            <fieldset key={step}>
              <legend className="sr-only">自分に近い答えをひとつ選ぶ</legend>
              {question.options.map(({ label, value }, index) => (
                <label key={value}>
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
                  />
                  <span aria-hidden="true">{index === 0 ? "A" : "B"}</span>
                  {label}
                </label>
              ))}
            </fieldset>
            <div className="quiz-actions">
              <button type="button" onClick={() => setStep(step - 1)}>
                <RiArrowLeftLine aria-hidden="true" />
                戻る
              </button>
              <button
                type="submit"
                disabled={selected === undefined}
                className="quiz-primary"
              >
                {lastQuestion ? "結果を見る" : "次へ"}
                <RiArrowRightLine aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <section className="quiz-sheet quiz-cover">
          <div className="quiz-night">
            <BookshopCat pose="navigator" />
            <p>
              全{total}問　・　{readingTypes.length}タイプ
            </p>
            <h1>読書タイプ診断</h1>
          </div>
          <div className="quiz-body">
            <p>
              本の選び方、読むペース、読後の過ごし方。
              <br />
              ふだんのあなたに近い答えを選んで、
              <br />
              自分の読書タイプを見つけましょう。
            </p>
            <button
              type="button"
              className="quiz-primary"
              ref={startRef}
              onClick={() => {
                returning.current = true;
                setStep(0);
              }}
            >
              診断をはじめる <RiArrowRightLine aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
