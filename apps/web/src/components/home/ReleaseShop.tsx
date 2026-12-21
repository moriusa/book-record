import { CatCollar, Head, Tail } from "../ui/BookshopCat";
import "./release-shop.css";

function BookRow() {
  return (
    <g stroke="#102e2a" strokeWidth="1.6">
      <path fill="#bb5839" d="M0 0v-62h16V0Z" />
      <path fill="#d3a358" d="M16 0v-49h11V0Z" />
      <path fill="#54816c" d="M27 0v-68h18V0Z" />
      <path fill="#89402d" d="M45 0v-60h12V0Z" />
      <path fill="#efca86" d="m57-56 13-3L83-3 70 0Z" />
      <path
        stroke="#ffe2a3"
        d="M3-53h10M3-49h10M3-8h10m16-51h14m-14 4h14M29-10h14m-14 4h14m5-46h6m-6 43h6"
      />
      <path stroke="#995331" d="M19-44h5m-5 36h5m38-41 9-2m1 42 9-2" />
    </g>
  );
}

function Lamp() {
  return (
    <svg className="release-lamp" viewBox="0 0 300 160" fill="#f2cf89">
      <path fill="#ffe3a2" opacity=".085" d="M51 76h93l42 84H9Z" />
      <path d="M95 72h5v75h-5Zm-28 88q0-12 31-12t31 12Z" />
      <path fill="none" stroke="#ffde94" strokeWidth="2" d="M121 73v32" />
      <circle cx="121" cy="106" r="4" />
      <path d="M86 22a12 12 0 0 1 24 0Z" />
      <path fill="#d78742" d="M52 78 71 22h54l19 56Z" />
      <path fill="#f6c577" d="m68 78 13-56h34l13 56Z" />
      <path fill="#ffe3a0" d="m88 78 4-56h12l4 56Z" />
      <path d="M48 76h100v5H48Zm20-57h60v5H68Z" />
      <path d="M22 40q1 8 7 10-6 1-7 10-1-9-7-10 6-2 7-10m144-7q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6M276 90q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10" />
      <g transform="translate(131 160)">
        <BookRow />
      </g>
      <g stroke="#92ad82" strokeWidth="2.5" fill="none">
        <path d="M236 130q0-51-32-75m35 64q-2-50 19-72" />
      </g>
      <path
        fill="#92ad82"
        d="M216 68q-30-5-29-28 22 2 29 28m13 24q-28 0-32-17 23-2 32 17m-3-15q-16-12-8-27 14 12 8 27m25-16q-4-29 21-34 3 21-21 34m-9 31q7-26 33-25-5 21-33 25m-3 20q8-16 23-13-5 15-23 13"
      />
      <path fill="#b35439" d="M217 122h42l-6 38h-30Z" />
      <path d="M214 119h48v7h-48Z" />
    </svg>
  );
}

function WhitePaw() {
  return (
    <g>
      <path
        fill="#f5e6bf"
        stroke="#e6cf9f"
        d="M0 0Q7-3 15 0L16 9Q16 12 12 12H-5Q-9 12-8 8Q-7 3 0 2Z"
      />
      <path d="M-3 12q0-3 2-5m4 5q0-3 2-5" stroke="#bd9358" fill="none" />
    </g>
  );
}

function Bookseller() {
  return (
    <svg
      className="release-bookseller"
      viewBox="0 0 292 160"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g fill="#ffdc90">
        <path d="M118 9q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M40 57q1 8 7 9-6 1-7 10-1-9-7-10 6-1 7-9M262 32q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8" />
        <circle cx="53" cy="24" r="2" />
        <circle cx="211" cy="13" r="2" />
      </g>
      <g className="release-butterfly">
        <path
          fill="#ffd886"
          d="M86 50Q68 54 65 34q20-1 21 16Q85 28 101 26q6 15-15 24"
        />
        <path
          fill="#e8a852"
          d="M86 50q-11 17-15 4-1-6 15-4 14-10 15 0-2 9-15 0"
        />
        <path d="m83 44 5 12" stroke="#b46b32" strokeWidth="2.5" />
        <path
          fill="none"
          d="M83 45q-1-8-6-10m6 10q-2-7 0-12"
          stroke="#ffe0a4"
          strokeWidth="1.2"
        />
      </g>
      <Tail d="M194 148C260 154 218 70 252 70Q268 70 266 91" />
      <path
        fill="#102829"
        stroke="#e5c990"
        strokeWidth="1.8"
        d="M136 55C136 76 112 94 123 119L122 152L140 157H191C219 157 220 124 202 105C189 90 171 83 164 61Z"
      />
      <path
        fill="#f5e6bf"
        d="M130 74Q124 95 130 106L134 101L136 112Q148 100 154 78Z"
      />
      <g transform="translate(122 145)">
        <WhitePaw />
      </g>
      <path
        stroke="#dfbf86"
        strokeWidth="1.6"
        fill="none"
        d="M142 112Q139 130 139 148M160 115Q155 133 155 149M188 116Q164 120 168 147C160 148 158 157 165 157"
      />
      <g transform="translate(139 147)">
        <WhitePaw />
      </g>
      <CatCollar
        band="M133 66C144 72 157 74 167 69L172 76C161 85 143 83 129 76Z"
        x={138}
        y={84}
      />
      <g transform="translate(148 65) rotate(16) translate(-498 -305)">
        <Head collar={false} />
      </g>
      <g transform="translate(16 160)">
        <BookRow />
      </g>
    </svg>
  );
}

export default function ReleaseShop() {
  return (
    <div aria-hidden="true" className="release-shop">
      <Lamp />
      <Bookseller />
    </div>
  );
}
