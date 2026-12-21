import type { GroupOption, SortDirection, SortOption } from "@/types/book";
import { FrontBib, FrontCollar, FrontPortrait } from "./BookshopCat";

export type SettingValue = SortOption | SortDirection | GroupOption;

const glyphs = {
  CREATED: (
    <>
      <circle cx="15" cy="16" r="11" />
      <path d="M15 9v7l5 3" />
      <path className="setting-foil" d="M24 3v6m-3-3h6" />
    </>
  ),
  TITLE: (
    <>
      <path d="M7 4h18v24H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM9 4v18m16 0H7a3 3 0 0 0-3 3" />
      <path className="setting-foil" d="M13 10h8m-4 0v7m-2 0h4" />
    </>
  ),
  RATING: (
    <>
      <path d="m16 3 4 8.5 9 1.2-6.5 6.3 1.6 9-8.1-4.3L8 28l1.5-9L3 12.7l9-1.2Z" />
      <path
        className="setting-foil"
        fill="currentColor"
        stroke="none"
        d="m16 10 1.7 4.2 4.6.3-3.6 3 1.2 4.4-3.9-2.5-3.9 2.5 1.2-4.4-3.6-3 4.6-.3Z"
      />
    </>
  ),
  SALES_DATE: (
    <>
      <rect x="4" y="7" width="24" height="21" rx="2" />
      <path d="M4 13h24M10 4v6m12-6v6" />
      <path className="setting-foil" d="m12 20 3 3 6-6" />
    </>
  ),
  DESC: (
    <>
      <path d="M4 6h14M4 13h10M4 20h6" />
      <path className="setting-foil" d="M23 8v18m-5-5 5 5 5-5" />
    </>
  ),
  ASC: (
    <>
      <path d="M4 26h14M4 19h10M4 12h6" />
      <path className="setting-foil" d="M23 24V6m-5 5 5-5 5 5" />
    </>
  ),
  NONE: (
    <>
      <path d="M3 27h26M6 24V8h5v16m3 0V5h5v19" />
      <path className="setting-foil" d="m25 24-4-14 4-1 4 14Z" />
    </>
  ),
  AUTHOR: (
    <>
      <path d="M5 27 23 9m-15 15q-1-12 10-17 5-2 11-3-1 6-4 11l-6 2h5q-4 6-16 7Z" />
      <path className="setting-foil" d="M14 28h13" />
    </>
  ),
  PUBLISHER: (
    <>
      <path d="M3 13h26L16 4ZM7 16v8m6-8v8m6-8v8m6-8v8M3 28h26" />
      <circle className="setting-foil" cx="16" cy="9.5" r=".9" />
    </>
  ),
  SERIES: (
    <>
      <path d="M3 5h8v22H3zm9 0h8v22h-8zm9 0h8v22h-8Z" />
      <path
        className="setting-foil"
        d="M6 11h2m7 0h2m7 0h2M6 22h2m7 0h2m7 0h2"
      />
    </>
  ),
} satisfies Record<SettingValue, React.ReactNode>;

export function ShelfSettingIcon({ value }: { value: SettingValue }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="setting-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyphs[value]}
    </svg>
  );
}

export function SettingsNight({ direction }: { direction: SortDirection }) {
  return (
    <>
      <svg
        className="settings-moon"
        viewBox="0 0 156 96"
        aria-hidden="true"
        fill="#f3d390"
      >
        <path d="M22 23q1 10 8 11-7 1-8 11-1-10-8-11 7-1 8-11M132 44q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8Z" />
        <circle cx="121" cy="23" r="2" />
        <circle cx="16" cy="65" r="1.7" />
        <path d="M40 85V46a37 37 0 0 1 74 0v39Z" fill="#203f4e" />
        <path d="M76 18a17 17 0 1 0 16 24Q72 41 76 18Z" />
        <path d="M96 24q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7Z" />
        <path d="M40 55Q60 51 77 68Q98 44 114 57V85H40Z" fill="#7d9682" />
        <path d="M40 69Q53 57 76 64T114 62V85H40Z" fill="#356256" />
        <path
          d="M40 75Q57 65 88 78L114 69V85H40ZM47 77l6-11h-3l7-16 7 16h-3l6 11Zm42 4 4-9h-2l6-13 6 13h-2l4 9Z"
          fill="#0b302c"
        />
        <path
          d="M40 85V46a37 37 0 0 1 74 0v39M36 85V46a41 41 0 0 1 82 0v39"
          fill="none"
          stroke="#c8ab73"
          strokeWidth="1.8"
        />
        <path d="M31 85h92" stroke="#ebc98c" strokeWidth="4" />
      </svg>
      <svg
        className="settings-keeper"
        data-direction={direction}
        viewBox="0 0 174 110"
        aria-hidden="true"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          fill="#f3d390"
          d="M33 17q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M151 42q1 7 6 8-5 1-6 9-1-8-6-9 5-1 6-8"
        />
        <circle cx="54" cy="12" r="2" fill="#f3d390" />
        <g transform="translate(102 1)">
          <path
            fill="#102829"
            stroke="#e6cf9f"
            strokeWidth="1.6"
            d="M-39 95Q-38 78-24 66L-18 48H18L24 66Q38 78 39 95Z"
          />
          <FrontBib />
          <FrontCollar />
          <g className="keeper-tilt">
            <FrontPortrait />
          </g>
          <path d="M-95 94H56" stroke="#e4bb76" strokeWidth="4" />
          <path d="M-95 99H56" stroke="#698674" strokeWidth="5" />
          {[-20, 20].map((x) => (
            <g key={x} transform={`translate(${x} 0)`} stroke="#b99963">
              <path
                fill="#f5e6bf"
                d="M-10 94C-10 79 10 79 10 94Q10 100 0 100T-10 94Z"
              />
              <path d="M-3 99v-4m6 4v-4" />
            </g>
          ))}
        </g>
        <g className="keeper-volumes" key={direction}>
          {(
            [
              ["#c26842", 45],
              ["#517f6b", 58],
              ["#c7994c", 70],
            ] as const
          ).map(([color, y], i) => (
            <g
              key={color}
              transform={`translate(${12 + 16 * (direction === "ASC" ? 2 - i : i)} ${y})`}
            >
              <rect
                width="14"
                height={93 - y}
                rx="1"
                fill={color}
                stroke="#efd9aa"
                strokeWidth="1.5"
              />
              <path d="M1 6h12" stroke="#f6dfa9" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>
    </>
  );
}
