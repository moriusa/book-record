import { FrontBib, FrontCollar, FrontPortrait } from "../ui/BookshopCat";
import type { Daylight } from "./ReadingWindow";
import "./post-office.css";

function Town({ time }: { time: Daylight }) {
  const hour = { morning: 8, day: 2, evening: 6, night: 10 }[time];
  return (
    <svg className="post-town" viewBox="0 0 300 148">
      <g fill="#ffdf96">
        {time === "night" ? (
          <path d="M64 12a26 26 0 1 0 24 34Q56 48 64 12M81 11q1 8 8 10-7 2-8 11-1-9-8-11 7-2 8-10" />
        ) : (
          <circle cx="64" cy={time === "day" ? 35 : 56} r="25" />
        )}
        <path d="M18 31q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M174 39q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9" />
      </g>
      <path fill="#517868" d="M0 71Q49 60 105 93Q192 62 269 142H0" />
      <path fill="#234f45" d="M0 85Q58 77 164 122Q211 90 300 148H0" />
      {/* Each house shares a single roofline with its gable and window pair. */}
      {[
        [21, 83],
        [59, 98],
        [187, 90],
        [226, 108],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-18 65V16L0 0l18 16v49Z" fill="#102f30" />
          <path d="M-22 17 0-3l22 20h-7L0 4l-15 13Z" fill="#c4764d" />
          <path fill="#ffda89" d="M-11 21h7v10h-7zm15 0h7v10H4Z" />
        </g>
      ))}
      <path d="M0 129Q48 139 116 139T300 147v1H0Z" fill="#0b2929" />
      <g transform="translate(119 0)">
        {/* Clock and steeple sit behind the continuous roof of the hall. */}
        <path fill="#e3b672" d="M-24 57h48v47h-48Z" />
        <path fill="#123634" d="M-20 57h40v47h-40Z" />
        <path stroke="#ffdf96" strokeWidth="2" d="M0 27V8" />
        <path fill="#e98b54" d="M1 9h22l-8 6 8 5H1Z" />
        <path fill="#ac4c32" d="M-30 61 0 22l30 39Z" />
        <path fill="#da7650" d="M-30 61 0 22l-13 39Z" />
        <path fill="#ffdd99" d="M-30 60h60v3h-60Z" />
        <circle cy="81" r="15" fill="#ffde95" />
        <g stroke="#123634" strokeWidth="2.8" strokeLinecap="round">
          <path d="M0 70v11" />
          <path d="M0 81v-8" transform={`rotate(${hour * 30} 0 81)`} />
        </g>
        <path fill="#deae6c" d="M-43 114h86v31h-86Z" />
        <path fill="#a64a32" d="M-51 115l16-16h70l16 16Z" />
        <path fill="#ffde95" d="M-51 114h102v3H-51Z" />
        <path
          fill="#143737"
          d="M-34 123h14v15h-14zm54 0h14v15H20zm-11 22v-14a9 9 0 0 0-18 0v14Z"
        />
        <path
          stroke="#ffd78b"
          strokeWidth="1.5"
          d="M-27 123v15m54-15v15m-61-9h14m40 0h14"
        />
        <path fill="#9d6b43" d="M-46 144h92v4h-92Z" />
      </g>
      <g className="post-flight">
        <path
          d="M180 72q39 12 47-6c9-20-18-22-11-5s39 3 49-10"
          stroke="#f9d691"
          strokeWidth="1.7"
          strokeDasharray="4 5"
          fill="none"
        />
        <path d="m240 33 48-14-17 30-11-11-9 4 2-7Z" fill="#ffebbd" />
        <path d="m253 35 35-16-28 19-9 4Z" fill="#c58946" />
      </g>
    </svg>
  );
}

function MailCat({ night }: { night: boolean }) {
  return (
    <svg className="post-counter" viewBox="0 0 300 148">
      <path fill="#245149" d="M0 148Q50 103 141 115Q225 73 300 74V148Z" />
      <path fill="#0c312e" d="M22 148Q68 131 121 134Q210 97 300 101V148Z" />
      <path
        fill="#ffda8d"
        d="M49 39q1 10 8 11-7 2-8 12-1-10-8-12 7-1 8-11M82 17q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7m190 3q0 8 7 9-7 1-7 9-1-8-7-9 6-1 7-9"
      />
      <g transform="translate(241 48)">
        <path fill="#a8432e" d="M-24 96V19C-24-8 24-8 24 19V96Z" />
        <path d="M-24 19C-24-8 24-8 24 19ZM-28 20h56v5h-56Z" fill="#d27446" />
        <path fill="#611f1d" d="M-17 31h34v9h-34zm-11 57h56v8h-56Z" />
        <path
          fill="#ffe0a2"
          d="M-17 31h34v2h-34Zm6 21h22v3h-22Zm0 6h22v3H2v12h-4V61h-9Z"
        />
      </g>
      <g
        transform="translate(148 2) scale(1.26)"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M-42 111Q-42 75-22 64L-19 54H19L22 64Q42 75 42 111Z"
          fill="#102829"
          stroke="#e7cb8c"
          strokeWidth="1.6"
        />
        <FrontBib />
        <FrontCollar />
        <g transform="rotate(8 0 58)">
          <FrontPortrait smiling={night} />
        </g>
        <path fill="#ffedc1" stroke="#b78c51" d="M-43 82h86v29h-86Z" />
        <path fill="#efcf97" d="m-42 110 42-20 42 20Z" />
        <path fill="#fff3d5" stroke="#b78c51" d="m-43 82 43 19 43-19Z" />
        <circle cx="0" cy="100" r="6" fill="#ab442f" />
        <path fill="#ffdf96" d="m0 96 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path fill="#102829" d="M15 78q10-14 19 0l1 5H14Z" />
            <path
              fill="#f5e6bf"
              stroke="#bb955f"
              d="M14 84c0-14 21-14 21 0q0 5-10 5t-11-5Z"
            />
            <path stroke="#bb955f" d="M21 88v-4m7 4v-4" />
          </g>
        ))}
      </g>
      <path fill="#d3a063" d="M70 142h230v6H64Z" />
      <path d="M80 142h220" stroke="#ffe2a4" strokeWidth="2" />
    </svg>
  );
}

export default function PostOffice({ time }: { time: Daylight }) {
  return (
    <div aria-hidden="true" className="post-sky" data-sky={time}>
      <Town time={time} />
      <svg className="post-emblem" viewBox="0 0 150 38" fill="currentColor">
        <path
          d="M0 19h19m112 0h19M25 15l3 4-3 4-3-4Zm100 0 3 4-3 4-3-4Z"
          stroke="currentColor"
        />
        <path d="m33 9 16 2 4 6Q37 16 33 9m5 10 15 1v5q-10 0-15-6m79-10-16 2-4 6q16-1 20-8m-5 10-15 1v5q10 0 15-6M56 6h38L75 21ZM56 9l19 15L94 9v22H56Z" />
      </svg>
      <MailCat night={time === "night"} />
    </div>
  );
}
