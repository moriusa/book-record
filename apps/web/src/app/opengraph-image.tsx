import { KeeperCat } from "@/components/ui/BookshopCat";
import { frontispiece } from "@/components/share/Cover";
import { cardSize, homeImage } from "@/lib/publicPageMetadata";

export const alt = homeImage.alt;
export const size = cardSize;
export const contentType = "image/png";

const spines = ["#cf6543", "#83ab9e", "#e7b961", "#4d7891", "#864332"];
function Study() {
  return (
    <svg viewBox="0 0 548 500" strokeLinecap="round" strokeLinejoin="round">
      <path
        fill="#132f3b"
        stroke="#efc77d"
        strokeWidth="3"
        d="M48 416V238a226 213 0 0 1 452 0v178Z"
      />
      <path
        stroke="#efc77d"
        fill="none"
        d="M37 416V238a237 224 0 0 1 474 0v178"
      />
      <path
        fill="#efc77d"
        d="M210 69a32 32 0 1 0 38 40q-45 1-38-40M274 0q2 22 16 25-14 3-16 25-2-22-16-25Q272 22 274 0"
      />
      {[
        [128, 114],
        [287, 80],
        [379, 102],
        [422, 135],
        [171, 180],
        [356, 171],
        [138, 209],
      ].map(([x, y]) => (
        <path
          key={x}
          fill="#ffe29c"
          transform={`translate(${x} ${y})`}
          d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"
        />
      ))}
      <path fill="#73939a" d="M50 272l112-43 86 39 117-50 134 66v122H50Z" />
      <path fill="#28625b" d="M50 276q83-50 214 27 126-86 235-17v119H50Z" />
      <path fill="#0d312f" d="M49 342q228-122 450 18v57H49Z" />
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(548 0) scale(-1 1)" : undefined}
        >
          {[0, 1].map((row) => (
            <g key={row} transform={`translate(49 ${310 + row * 104})`}>
              <path fill="#092422" d="M0-91h106V0H0Z" />
              {[70, 83, 64, 78, 72].map((h, i) => (
                <g key={i} transform={`translate(${4 + i * 20} ${-h})`}>
                  <rect
                    width="18"
                    height={h}
                    rx="2"
                    fill={spines[(i + row + side * 2) % 5]}
                  />
                  <path
                    stroke="#fff1c9"
                    strokeWidth="2"
                    d={`M3 7h12m-6 9v18M3 ${h - 7}h12`}
                  />
                </g>
              ))}
              <path fill="#b77945" d="M0 0h108v7H0Z" />
              <path stroke="#fed792" strokeWidth="3" d="M0 0h108" />
            </g>
          ))}
        </g>
      ))}
      <path
        fill="#9e573a"
        stroke="#f0c47e"
        strokeWidth="3"
        d="M23 416h502v12H23Z"
      />
      <g transform="translate(96 144) scale(1.6)">
        <KeeperCat />
      </g>
    </svg>
  );
}

export default function OpenGraphImage() {
  return frontispiece({
    color: "#103b35",
    art: <Study />,
    label: "無料の読書記録・積読管理アプリ",
    heading: ["つみほん"],
    note: "読みたい本も、読んだ本も、\n自分だけの本棚に。",
  });
}
