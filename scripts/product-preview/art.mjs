// Small original stationery prints. The individual objects double as icons.
const marker = (x, color) => `
  <g transform="translate(${x} 0)">
    <rect x="-9" y="-61" width="18" height="120" rx="4" fill="${color}"/>
    <path fill="#fffbee" d="M-9-27H9v79H-9z"/>
    <path fill="#193b35" opacity=".12" stroke="none" d="M4-59h4V55l-4 3z"/>
    <rect x="-6" y="-56" width="6" height="36" rx="3" fill="${color}"/>
    <path d="M-4 13v27m4-22v22" opacity=".4" stroke-width="1.3"/>
    <path d="M-4-53v25" stroke="#fff" opacity=".65" stroke-width="2.5"/>
    <path d="M-4 3h8" stroke="${color}" stroke-width="5"/>
  </g>`;

const objects = {
  marker: `<g transform="rotate(32)">
    ${marker(-23,"#88cabe")}${marker(0,"#f4a398")}${marker(23,"#ffcf60")}
  </g>`,
  note: `<g transform="rotate(16)">
    <rect x="-51" y="-50" width="102" height="105" rx="5" fill="#ecd7ac"/>
    <rect x="-51" y="-56" width="102" height="105" rx="5" fill="#fffbea"/>
    ${["#f3a790", "#f9d568", "#90c9b2", "#a1c7dc"].map((c,i) => `
    <g transform="translate(${i*23-35} 0)">
      <path fill="${c}" d="M-9-40H9v83H-9z"/>
      <path fill="#fff" opacity=".47" stroke="none" d="M-8-16H8v55H-8z"/>
      <path d="M-8 38H8"/>
    </g>`).join("")}
    <path d="M-10-49h20" stroke-width="3"/>
  </g>`,
  pen: `<g transform="rotate(41)">
    <path fill="#18574f" d="M-11-58q11-9 22 0v70h-22z"/>
    <path fill="#ffd383" d="M-11-51h22v6h-22zm0 55h22v8h-22z"/>
    <path fill="#213936" d="M-10 12h20L8 32H-8z"/>
    <path fill="#ffd383" d="M-7 32H7l3 12L0 69l-10-25z"/>
    <path d="M0 43v25"/><circle cx="0" cy="42" r="2"/>
    <path stroke="#9dccc2" d="M-6-39V-6"/>
    <path fill="#24685b" d="M-40-18h21v73q-10 7-21 0Z"/>
    <path fill="#ffd383" d="M-40-16h21v6h-21zm7 66V14q3-5 6 0v36z"/>
  </g>`,
  ink: `<g transform="rotate(9)">
    <path fill="#538883" d="M-22-35h44v10l22 14 3 53-10 10h-74l-10-10 3-53 22-14z"/>
    <path fill="#173b42" d="M-40 1q19-7 40 0t40 0v38l-8 7h-64l-8-7z"/>
    <rect fill="#204847" x="-27" y="-55" width="54" height="20" rx="3"/>
    <path stroke="#facd7c" d="M-21-48h42m-42 6h42"/>
    <path fill="#fff1cc" d="M-30 3h60v36h-60z"/>
    <path fill="#377775" d="M0 9Q18 32 0 32T0 9Z"/>
  </g>`,
  book: `<g transform="rotate(22)">
    <rect fill="#154c45" x="-45" y="-52" width="90" height="116" rx="6"/>
    <rect fill="#fff3cc" x="-44" y="-52" width="86" height="111" rx="4"/>
    <rect fill="#528d76" x="-45" y="-61" width="90" height="114" rx="5"/>
    <path d="M-34-60V53M34-61V53"/>
    <path fill="#ffedc6" d="M-23-39H22v32H-23z"/>
    <path d="M-14-26h27m-22 7H9"/>
    <path fill="#db7754" d="M12 54h10v19l-5-5-5 5z"/>
  </g>`,
};

export function art(type, small = false) {
  const scene = `
    <ellipse cx="1" cy="3" rx="92" ry="87" fill="#dfede1" stroke="none"/>
    <g transform="translate(-21 7) rotate(-16)">
      <path d="M-53-49h87v118h-87z" fill="#f4c57d"/>
      <path d="M-53-55h87v118h-87z" fill="#fffdf2"/>
      <path d="M-40-54V62" stroke="#e2917a" stroke-width="1.5"/>
      <path d="M-49-30h76m-76 14h76M-49-2h76m-76 14h76m-76 14h76m-76 14h76" stroke="#9dbeb5" stroke-width="1.1"/>
      <path d="M-32-19h41m-41 28h28" stroke="#f8d572" stroke-width="7"/>
      <path d="M-19-43v-17a6 6 0 0 0-12 0v22a4 4 0 0 0 8 0v-17" stroke="#a65c3f" fill="none" stroke-width="2.8"/>
    </g>
    <path fill="#ffd276" d="M-83-55q1 9 10 11-9 2-10 11-2-9-10-11 8-2 10-11ZM79 16q2 11 12 13-10 2-12 13-2-11-12-13 10-2 12-13ZM11-85l3 6 6 3-6 2-3 7-3-7-6-2 6-3z"/>
    <path fill="none" d="M84-52l8-6m-14 0 4-10m4 22 9-2" stroke="#b86746" stroke-width="3"/>
  `;
  return `<svg aria-hidden="true" viewBox="${small ? "-74 -74 148 148" : "-107 -96 214 192"}" fill="none"
    stroke="#21433d" stroke-linejoin="round" stroke-linecap="round" stroke-width="${small ? 4 : 2.35}">
    ${small ? "" : scene}
    <g transform="${small ? "" : "translate(22 4)"}">${objects[type]}</g>
  </svg>`;
}
