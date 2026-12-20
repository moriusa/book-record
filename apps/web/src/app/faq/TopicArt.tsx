import styles from "./faq.module.css";

const paper = "var(--color-paper)";
const light = "#ffdc8e";

function Tree() {
  return <path d="M0 0v-7h-10l6-10h-4l6-10h-3L2-41l7 14H6l6 10H8l6 10H4v7Z" />;
}

function Books() {
  return (
    <g>
      <path d="M0 0v-27h10V0Zm12 0v-35h11V0Zm14-26 10-3 7 26-10 3Z" />
      <path
        fill="none"
        stroke={light}
        strokeWidth="2"
        d="M2-20h6m-6 14h6m6-22h7m-7 4h7m-7 18h7m9-15 7-2m-3 16 7-2"
      />
    </g>
  );
}

const scenes = {
  "getting-started": (
    <>
      <g transform="translate(20 52) scale(.68)">
        <Tree />
      </g>
      <g transform="translate(35 52) scale(.92)">
        <Tree />
      </g>
      <path d="M48 52V29h-5l26-18 26 18h-5v23Zm33-33V9h6v15Z" />
      <path fill={light} d="M54 34h14v12H54Zm19 18V39a6 6 0 0 1 12 0v13Z" />
      <path stroke="currentColor" strokeWidth="2" d="M61 34v12m-7-6h14" />
      <circle cx="69" cy="24" r="3" fill={light} />
      <g transform="translate(104 52) scale(.6)">
        <Tree />
      </g>
      <g transform="translate(119 52)">
        <Tree />
      </g>
    </>
  ),
  "adding-books": (
    <>
      <path d="M24 52V16h4v36Zm-7-33 2 13h14l2-13-9-9Zm4 24h10l3 9H18Z" />
      <path fill={light} d="M20 20h12l-2 9h-8Z" />
      <g transform="translate(59 38) scale(.83)">
        <Books />
      </g>
      <path d="M40 21h12l5 16h56v6H53l-5-18h-8Z" />
      <circle cx="64" cy="47" r="5" />
      <circle cx="102" cy="47" r="5" />
      <path fill="#bb813b" d="M96 35V18h10v17Z" />
      <path stroke={light} strokeWidth="2" d="M98 22h6" />
    </>
  ),
  "reading-records": (
    <>
      <path d="M5 51l6-19q21-3 36 6 17-9 36-6l7 19Z" />
      <path
        fill={paper}
        d="M14 35q17-2 31 6v7q-16-5-35-2Zm35 6q16-8 31-6l4 11q-20-3-35 2Z"
      />
      <path d="M93 52v-9l5-5v-5h17v5l5 5v9Zm14-18Q111 6 137 3l-7 13-10 4 7 1q-6 9-20 13Z" />
      <path stroke={light} strokeWidth="2" d="M100 46h13" />
      <path stroke="currentColor" strokeWidth="2.5" d="M105 38l16-19" />
    </>
  ),
  "lists-and-sharing": (
    <>
      <g transform="translate(20 52) scale(.86)">
        <Books />
      </g>
      <path d="M58 52V18h30v34Z" />
      <path
        fill={light}
        d="M73 43c-3-3-10-7-10-12a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3q0 5-10 12Z"
      />
      <g transform="translate(128 52) scale(-.85 .85)">
        <Books />
      </g>
    </>
  ),
};

export default function TopicArt({ topic }: { topic: keyof typeof scenes }) {
  return (
    <svg
      viewBox="0 0 146 52"
      aria-hidden="true"
      fill="currentColor"
      className={styles.scene}
    >
      <g className={styles.stars} fill="#b87933">
        <path d="M8 7q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7ZM49 4l3 5-3 5-3-5ZM98 4q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z" />
      </g>
      {scenes[topic]}
    </svg>
  );
}
