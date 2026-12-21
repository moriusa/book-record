import TrainCat from "./TrainCat";
import styles from "./ReadingLoader.module.css";

function Wheel({ x, radius }: { x: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${190 - radius})`}>
      <circle r={radius} fill="#112d2d" stroke="#f3ce84" strokeWidth="2.5" />
      <g transform={`scale(${radius / 24})`}>
        <circle r="18" fill="#a1462d" stroke="#e6ae64" strokeWidth="2" />
        <g className={radius === 24 ? styles.driver : styles.wheel}>
          <path
            d="M0-18v36M-18 0h36M-13-13l26 26m0-26-26 26"
            stroke="#f0b765"
            strokeWidth="2.6"
          />
          <circle cy="-11" r="3" fill="#ffedba" />
        </g>
        <circle r="5" fill="#ffdf92" stroke="#422f21" strokeWidth="2" />
      </g>
    </g>
  );
}

function Engine() {
  return (
    <g stroke="#edc682" strokeWidth="2">
      <g className={styles.carriage}>
        <path
          fill="#153d39"
          d="M93 158v-39h13l-4-31h-5v-8h33v8h-5l-4 31h16v-10a10 10 0 0 1 20 0v10h25v39Z"
        />
        <path d="M102 90h23m-20 23h16m-28 6h88m-76 1v37m46-37v37" />
        <path fill="#b44d31" d="M82 128h11v21H82Z" />
        <path stroke="#ffde86" strokeWidth="5" d="M81 130v17" />
        <path
          fill="#ffdf8e"
          stroke="none"
          d="M127 125q2 11 11 13-9 2-11 13-2-11-11-13 9-2 11-13"
        />
        <path fill="#185048" d="M176 58h92v110h-92Z" />
        <path fill="#a5482e" d="M171 61v-7q51-9 102 0v7Z" />
        <path fill="#ffda8c" d="M184 139V77q38-20 76 0v62Z" />
        <TrainCat />
        <path
          d="M86 157h102v9H86Zm171 0h23v9h-23ZM86 166l-15 21h17l6-21Z"
          fill="#b14c31"
        />
      </g>
      <Wheel x={113} radius={16} />
      <Wheel x={156} radius={16} />
      <Wheel x={222} radius={24} />
    </g>
  );
}

function NightTrain() {
  return (
    <svg
      aria-hidden="true"
      className={styles.train}
      viewBox="0 0 360 246"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="none"
        stroke="#b28745"
        strokeWidth="1.7"
        d="M45 191v-49a135 135 0 1 1 270 0v49"
      />
      <path fill="#163a40" d="M50 191v-49a130 130 0 1 1 260 0v49Z" />
      <path fill="#477462" d="M50 149q64-75 136 8 68-76 124-20v54H50Z" />
      <path fill="#0b3433" d="M50 122q66 3 130 69H50ZM204 191l106-50v50Z" />
      <g fill="#ffda88">
        <path d="M97 52a13 13 0 1 0 4 23q-14-6-4-23M157 30l3 8 6 3-6 3-3 8-3-8-6-3 6-3Z" />
        <path
          d="M28 108q1 12 10 14-9 2-10 14-1-12-10-14 9-2 10-14M332 136q1 9 8 11-7 2-8 11-1-9-8-11 7-2 8-11"
          fill="#bc863a"
        />
        <path d="M284 82q1 10 8 12-7 2-8 12-1-10-8-12 7-2 8-12" />
        <circle cx="146" cy="73" r="2" />
        <circle cx="192" cy="28" r="2" />
        <circle cx="71" cy="110" r="2" />
      </g>
      <g fill="#ffefd0">
        {[0, 1, 2].map((i) => (
          <circle key={i} className={styles.steam} cx="114" cy="72" r="4" />
        ))}
      </g>
      <Engine />
      <path d="M38 191h284" stroke="#703825" strokeWidth="4" />
      <path
        fill="#a34a31"
        stroke="#713b27"
        strokeWidth="2"
        d="M17 197q109-4 163 21 54-25 163-21v29q-91-4-153 14h-20q-62-18-153-14Z"
      />
      <path
        fill="#fff0cb"
        stroke="#ae773a"
        strokeWidth="2"
        d="M24 191q101-4 156 19 55-23 156-19v28q-97-1-156 17-59-18-156-17Z"
      />
      <path
        fill="none"
        stroke="#ba8645"
        strokeWidth="1.6"
        d="M180 210v26M25 211q92-2 145 14m-130-23q81 0 117 13m33 10q53-16 145-14m-132 4q36-13 117-13"
      />
    </svg>
  );
}

export default function ReadingLoader({
  children = "ページを開いています",
  size = "page",
}: {
  children?: string;
  size?: "page" | "section" | "inline";
}) {
  return (
    <div className={styles.loader} data-size={size} role="status">
      {size !== "inline" && <NightTrain />}
      <span>{children}</span>
      <span aria-hidden="true" className={styles.books}>
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
