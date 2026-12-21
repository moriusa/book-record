"use client";

import { useCallback, useRef, useState } from "react";
import {
  CatCollar,
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Head,
} from "./BookshopCat";
import styles from "./ReadingLoader.module.css";

const poses = ["watch", "wave", "moon", "read", "nap"] as const;
type Pose = (typeof poses)[number];

// Draw without replacement, including across the boundary between rounds.
let remaining: Pose[] = [];
let previous: Pose | undefined;

function drawPose() {
  if (!remaining.length) remaining = [...poses];
  const choices = remaining.filter((pose) => pose !== previous);
  const pose = choices[Math.floor(Math.random() * choices.length)];
  remaining.splice(remaining.indexOf(pose), 1);
  previous = pose;
  return pose;
}

function Paw({
  x,
  y = 0,
  scale = 1,
}: {
  x: number;
  y?: number;
  scale?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke="#ac7740"
      strokeWidth="1.2"
    >
      <path fill="#f5e6bf" d="M-9 0c0-13 18-13 18 0q0 5-9 5t-9-5Z" />
      <path d="M-3 4V1m6 3V1" />
    </g>
  );
}

function Wave() {
  return (
    <g className={styles.wave}>
      <path fill="#102829" d="M11-17Q23-15 29-27l11 2Q35-8 17-3Z" />
      <path
        fill="#f5e6bf"
        stroke="#ac7740"
        strokeWidth="1.2"
        d="M28-25C25-41 49-40 40-23Q34-26 28-25Z"
      />
      <path stroke="#ac7740" strokeWidth="1.2" d="M33-35v4m5-4v4" />
    </g>
  );
}

function PocketBook() {
  return (
    <g strokeLinejoin="round" strokeWidth="1.1">
      <path
        fill="#9e422c"
        stroke="#6b3424"
        d="M-29-9H29L33 0Q15-2 0 1Q-15-2-33 0Z"
      />
      <path
        fill="#f1cc87"
        stroke="#b17a42"
        d="M-26-12Q-10-13 0-6 10-13 26-12L30-2Q13-4 0 0-13-4-30-2Z"
      />
      <path
        fill="#fff1cc"
        stroke="#b17a42"
        d="M-25-13Q-10-14 0-7 10-14 25-13L29-4Q12-6 0-1-12-6-29-4Z"
      />
      <path fill="none" stroke="#b17a42" d="M0-7V0M-12-9l8 3m8 0 8-3" />
      <Paw x={-20} y={-9} scale={0.78} />
      <Paw x={20} y={-9} scale={0.78} />
    </g>
  );
}

function FrontCat({ pose }: { pose: "watch" | "wave" | "read" }) {
  const waving = pose === "wave";
  return (
    <g transform={waving ? "translate(-6 0)" : undefined}>
      <g transform="translate(0 -67) scale(.74)">
        <path
          fill="#102829"
          d={
            waving
              ? "M-40 92q0-16 18-27l4-12h36l4 12q8 8 8 27Z"
              : pose === "read"
                ? "M-43 91Q-46 65-22 62l4-9h36l4 9q24 3 21 29Z"
                : "M-42 92q0-14 20-27l4-12h36l4 12q20 13 20 27Z"
          }
        />
        <FrontBib />
        {waving ? (
          <CatCollar band="M-21 57Q0 64 20 51l3 12q-21 13-46 6Z" x={0} y={76} />
        ) : (
          <FrontCollar />
        )}
        <g
          className={waving ? undefined : styles[pose]}
          transform={waving ? "rotate(-8 0 54)" : undefined}
        >
          <FrontPortrait smiling={waving} />
        </g>
      </g>
      {waving && <Wave />}
    </g>
  );
}

function MoonCat() {
  return (
    <>
      <path fill="#102829" d="M-23 1Q-22-15-14-23l6-10H9L15-18Q29-12 30 1Z" />
      <path fill="#f5e6bf" d="M-16-20L0-16l-7 9-1-3-5 9-4-9Z" />
      <g transform="translate(-11 -13) scale(.76)">
        <CatCollar band="M-6-18Q10-10 30-16L34-7Q11 0-9-9Z" x={0} y={-0.8} />
      </g>
      <g className={styles.moon}>
        <g transform="translate(-5 -37) rotate(14) scale(.71) translate(-496 -282)">
          <Head collar={false} />
        </g>
      </g>
    </>
  );
}

function NappingCat() {
  return (
    <>
      <path fill="#102829" d="M-27 1Q-22-28 8-28Q32-28 34 1Z" />
      <path fill="#f5e6bf" d="M-18-14H6L-1 0h-17Z" />
      <g className={styles.nap}>
        <g transform="translate(8 -7) scale(.76)">
          <CatCollar
            band="M-7-29Q5-32 11-27Q14-9-7 1l-10-7Q3-16-7-29Z"
            x={0}
            y={0}
          />
        </g>
        <g transform="translate(-10 -25) rotate(-15) scale(.72) translate(-496 -282)">
          <Head asleep collar={false} />
        </g>
      </g>
    </>
  );
}

export default function TrainCat() {
  // The server and the first client render share the original portrait.
  const [pose, setPose] = useState<Pose>("watch");
  const chosen = useRef(false);
  const onMount = useCallback((node: SVGGElement | null) => {
    if (node && !chosen.current) {
      chosen.current = true;
      setPose(drawPose());
    }
  }, []);

  return (
    <g
      ref={onMount}
      data-pose={pose}
      transform="translate(222 138)"
      stroke="none"
      strokeWidth="1.4"
    >
      {pose === "moon" ? (
        <MoonCat />
      ) : pose === "nap" ? (
        <NappingCat />
      ) : (
        <FrontCat pose={pose} />
      )}
      <path
        fill="#bd6039"
        stroke="#edc682"
        strokeWidth="2"
        d="M-41 0h82v6h-82Z"
      />
      {pose === "read" ? (
        <PocketBook />
      ) : pose === "nap" ? (
        <>
          <Paw x={-22} y={-1} scale={0.9} />
          <Paw x={-5} y={-1.5} scale={0.9} />
        </>
      ) : (
        <>
          <Paw x={-19} />
          {pose !== "wave" && <Paw x={19} />}
        </>
      )}
    </g>
  );
}
