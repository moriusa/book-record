import { CatCollar, Head, Tail } from "@/components/ui/BookshopCat";
import { bindings } from "./TenPlate";
import styles from "./exchange.module.css";

const gold = "#f4cb82";

export function ExchangeScene({ index }: { index: number }) {
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 440 140"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M57 25a23 23 0 1 0 17 31Q49 53 57 25Z" fill="#ffdd8b" />
      <path
        fill={gold}
        d="M75 24l2 7 5 2-5 2-2 7-2-7-5-2 5-2ZM119 19l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM244 22l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM381 15l2 5 4 2-4 2-2 5-2-5-4-2 4-2Z"
      />
      <path fill="#346259" d="M9 111L49 83 62 92 85 76 150 130H9Z" />
      <path fill="#799a80" d="M68 91 85 76 107 94 85 84 80 88 77 85Z" />
      <path
        stroke="#c7b273"
        strokeWidth="1.2"
        fill="#092b29"
        d="M12 130L23 115H17L29 99H23L36 75 49 99H43L55 115H49L60 130ZM62 130L72 118H66L76 104H71L81 86 91 104H86L96 118H90L100 130Z"
      />
      {/* The selected volume rests on the same shelf as the bound set. */}
      <g stroke={gold} strokeWidth="1.6">
        <path
          d="M299 111H195a9 9 0 0 0 0 18H299Z"
          fill={bindings[index % bindings.length]}
        />
        <path
          d="M297 115H198a5 5 0 0 0 0 10H297Z"
          fill="#ffedc6"
          stroke="none"
        />
        <path d="M207 120H282" stroke="#c89654" strokeWidth="1" />
      </g>
      {bindings.map((color, i) => {
        const height = [58, 79, 68, 87, 75][i];
        return (
          <g
            key={color}
            transform={`translate(${322 + i * 20} ${129 - height})`}
            fill={gold}
          >
            <rect
              width="18"
              height={height}
              rx="2"
              fill={color}
              stroke={gold}
              strokeWidth="1.4"
            />
            <path
              d={`M2 6h14M2 ${height - 6}h14`}
              stroke={gold}
              strokeWidth="1.8"
            />
            <path
              transform={`translate(9 ${height / 2})`}
              d="M0-7Q1-1 5 0 1 1 0 7-1 1-5 0-1-1 0-7Z"
            />
          </g>
        );
      })}
      <path
        stroke={gold}
        strokeWidth="2"
        strokeDasharray="1 6"
        d="M254 101C279 88 249 72 249 88S291 86 297 53"
        fill="none"
      />
      <path
        className={styles.star}
        fill="#ffdf95"
        d="M299 21l5 11 12 1-9 9 2 11-10-6-11 6 2-11-9-9 13-1Z"
      />
      <Tail d="M139 122C94 132 120 69 101 57Q87 49 87 65" />
      <path
        fill="#102829"
        stroke="#ead29c"
        strokeWidth="1.6"
        d="M181 58C164 80 129 79 129 112Q129 129 145 129H186L189 112Q211 99 204 62Z"
      />
      <path
        fill="#f5e6bf"
        d="M184 68L205 65Q207 84 201 96L197 84 194 91Q187 83 184 68Z"
      />
      <path
        fill="none"
        stroke="#e1c487"
        strokeWidth="1.4"
        d="M151 94Q172 95 171 120"
      />
      <path fill="#f5e6bf" d="M167 129L169 120H177Q186 120 186 129Z" />
      <path
        fill="#102829"
        stroke="#edd6a2"
        strokeWidth="1.6"
        d="M182 90Q190 111 207 111H231Q231 99 217 98Q205 97 205 86"
      />
      <path fill="#f5e6bf" d="M211 111H231Q231 99 217 98H214Z" />
      <path fill="none" stroke="#bd965a" d="M226 110q0-4-2-5m-4 5q0-3-2-5" />
      <CatCollar
        band="M174 68Q188 79 206 74L206 66Q193 72 179 60Z"
        x={201}
        y={79}
      />
      <g transform="translate(192 47) scale(-1 1) rotate(6) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <path
        fill="#9f5434"
        stroke={gold}
        strokeWidth="1.5"
        d="M7 130H433V137H7Z"
      />
    </svg>
  );
}
