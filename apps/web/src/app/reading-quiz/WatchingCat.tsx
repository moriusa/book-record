const paper = "#fff0c6";
const ink = "#10292e";
const red = "#d16741";

const tail = "M222 194C242 212 275 220 275 186Q275 170 262 176";

// Plain SVG elements are also supported by the social image renderer.
export const watchingCat = (
  <g>
    <g stroke={paper} strokeLinejoin="round" strokeWidth="2" fill={ink}>
      <path d="M184 207q-10-24 20-60-15-8-14-24l2-22 15 13q10-4 22 0l15-13 1 22q2 16-14 24 29 38 18 60Z" />
      <path d="M191 130l-15-4m17 10-15 1m66-7 15-4m-17 10 15 1" />
      <g fill="none">
        <path d={tail} strokeWidth="16" />
        <path d={tail} stroke={ink} strokeWidth="12" strokeLinecap="round" />
        <path
          d="M275 186Q275 170 262 176"
          strokeWidth="12"
          strokeLinecap="round"
        />
      </g>
    </g>
    <path fill={red} d="M201 144q17 7 32 0l4 9q-18 9-40 0Z" />
  </g>
);
