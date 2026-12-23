// Reuse the station cat's features and six compact scenes from kiosk-cats.svg.
// All scenes share the same 178 x 112 drawing area, with the counter at y=102.
function tail(path) {
  const stroke = (color, width, tip = "") =>
    `<path d="${path}" pathLength="100" stroke="${color}" stroke-width="${width}" ${tip}/>`;
  return stroke("#b99963", 14) + stroke("#102829", 12.5) +
    stroke("#f5e6bf", 12.5, 'stroke-dasharray="18 100" stroke-dashoffset="-82"');
}

const reading = `
  ${tail("M113 93Q143 98 144 77C145 58 157 58 157 68")}
  <g transform="translate(86 9)">
    <use href="#bib"/>
    <use href="#glasses" transform="rotate(-6 0 51)"/>
  </g>
  <use href="#counter"/>
  <use href="#book" transform="translate(86 104) scale(.94)"/>
  <use href="#cup" x="23" y="101"/>
  <use href="#star" x="39" y="42" fill="#bc8030"/>`;

const parcel = `
  ${tail("M65 94C41 100 22 86 33 76Q40 70 45 79")}
  <g transform="translate(94 9)">
    <use href="#bib"/>
    <use href="#smile" transform="rotate(8 0 51)"/>
  </g>
  <use href="#counter"/>
  <use href="#parcel" x="39" y="-51"/>
  <use href="#paw" transform="translate(68 91) rotate(-70)"/>
  <use href="#paw" transform="translate(120 91) rotate(70)"/>
  <path stroke="#ad6934" stroke-width="3" d="m44 21 7 8m-18 3 10 4m8-23 4 8"/>
  <use href="#star" x="138" y="49" fill="#bc8030"/>`;

const writing = `
  <g transform="translate(86 9)">
    <use href="#bib"/>
    <use href="#bright" transform="rotate(-10 0 51)"/>
  </g>
  <use href="#counter"/>
  <use href="#stack" transform="translate(146 99) scale(.86)"/>
  <path d="M30 100l13-14h66l10 14z" fill="#fff2ce" stroke="#a26c3c" stroke-width="2"/>
  <path d="M45 95q4-5 7-2t7-1l4 2" stroke="#2f6259" stroke-width="2"/>
  <path d="M110 96h7l2 12-5-3-3 3z" fill="#c66542"/>
  <use href="#paw" x="102" y="91"/>
  <g transform="translate(69 96) rotate(-37)">
    <rect x="-4" y="-55" width="8" height="46" rx="2" fill="#e5ab3b" stroke="#9c5c36"/>
    <path d="M-4-50h8v-7h-8z" fill="#d97560"/>
    <path d="M-4-9h8L0 0z" fill="#f7daa0" stroke="#67472d"/>
    <path d="M-4-47h8" stroke="#276058" stroke-width="4"/>
  </g>
  <use href="#paw" transform="translate(54 83) rotate(-55)"/>
  <use href="#star" x="133" y="43" fill="#bc8030"/>`;

const waving = `
  ${tail("M64 94C34 95 47 52 28 52")}
  <g transform="translate(92 9)">
    <use href="#wave"/>
    <use href="#smile" transform="rotate(-9 0 51)"/>
    <path stroke="#bc7633" stroke-width="3" d="M42 39l-6-7m13-2-1-8m10 9 5-7"/>
  </g>
  <use href="#counter"/>
  <use href="#stack" transform="translate(37 100) scale(.86)"/>
  <use href="#paw" x="77" y="101"/>`;

const backdrop = `
  <ellipse cx="89" cy="49" rx="79" ry="77" fill="currentColor"/>
  <g fill="#ffc860" stroke="#795324" stroke-width="1.3">
    <use href="#star" transform="translate(15 13) scale(1.45)"/>
    <use href="#star" transform="translate(162 -5) scale(1.8)"/>
    <use href="#star" transform="translate(143 -11) scale(.85)"/>
  </g>
  <path d="M49-8q14-10 31-11" stroke="#fffef8" stroke-width="3"/>
  <circle cx="41" cy="-2" r="2.3" fill="#fffef8"/>`;

export function makeCats(svg) {
  const compact = svg.childNodes
    .filter(node => node.getAttribute?.("transform")?.startsWith("translate(240 "))
    .map(node => node.innerHTML);
  if (compact.length !== 6) throw Error("Check the compact cat scenes in kiosk-cats.svg");
  const [bell, lens, ticket, nap, star, flag] = compact;
  const withTail = (scene, path) =>
    scene.replace(/<use href="#curl"[^>]*><\/use>/, tail(path));
  const scenes = [
    reading,
    withTail(lens, "M49 95Q19 99 21 77Q22 67 16 63"),
    parcel,
    writing,
    withTail(star, "M56 92C27 104 11 87 25 69"),
    nap,
    waving,
    withTail(bell, "M122 92Q151 100 153 76C154 66 148 56 141 61"),
    ticket,
    flag,
  ];
  const colors = ["#dceee3", "#f9e9c9", "#f8e3d7", "#deebef", "#e8e7f6"];
  const rows = scenes.map((scene,i) => `
    <g transform="translate(16 ${35+i*170})">
      <g color="${colors[i % colors.length]}">${backdrop}</g>
      ${scene}
    </g>`);
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 ${170*rows.length}"
    fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${svg.querySelector("defs").outerHTML}
    ${rows.join("")}
  </svg>`;
  return {
    sprite,
    image: "data:image/svg+xml;base64," + Buffer.from(sprite).toString("base64"),
    position: index => (index % rows.length) * 100 / (rows.length-1) + "%",
  };
}
