import fs from 'node:fs';
fs.mkdirSync('static/food', { recursive: true });
const svg = (body, bg = '#f4dfc5') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400"><defs><filter id="s"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#48301c" flood-opacity=".15"/></filter><pattern id="grain" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".7" fill="#724c24" opacity=".08"/></pattern></defs><path fill="${bg}" d="M0 0h560v400H0z"/><path fill="url(#grain)" d="M0 0h560v400H0z"/>${body}</svg>`;
const plate = `<ellipse cx="280" cy="224" rx="218" ry="152" fill="#f7faf6" filter="url(#s)"/><ellipse cx="280" cy="220" rx="198" ry="133" fill="none" stroke="#d4e0ce" stroke-width="3"/>`;
const bowl = (x, y, c, r = 40) =>
  `<ellipse cx="${x}" cy="${y + 5}" rx="${r + 5}" ry="${r * 0.7 + 4}" fill="#dce2d4"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="${c}"/><ellipse cx="${x}" cy="${y - 2}" rx="${r - 7}" ry="${r * 0.7 - 6}" fill="none" stroke="#ffffff55" stroke-width="2"/><path d="m${x - 10} ${y - 4}q12 -12 24 1" stroke="#557448" stroke-width="3" fill="none"/>`;
const seeds = Array.from({ length: 90 }, (_, j) => {
  const x = 150 + ((j * 43) % 270),
    y = 150 + ((j * 29) % 120);
  return `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.2" fill="#a96c2b" opacity=".6"/>`;
}).join('');
const dosa = `${plate}${bowl(144, 291, '#d7e4b4', 34)}${bowl(424, 277, '#b95b22', 36)}<g transform="rotate(-19 280 200)"><path d="M103 194Q226 82 443 189L420 251Q226 168 116 239Z" fill="#d49a42" stroke="#b87925" stroke-width="3"/><path d="M106 193Q239 135 443 189L430 215Q229 167 112 217Z" fill="#edbf6d"/><path d="M119 239Q256 178 420 251" fill="none" stroke="#926023" stroke-width="5"/>${seeds}</g><path d="m354 302 23-18 18 7-25 18z" fill="#638c42"/>`;
const riceGrains = Array.from({ length: 260 }, (_, j) => {
  const a = j * 2.399,
    r = Math.sqrt(j / 260) * 118,
    x = 280 + Math.cos(a) * r,
    y = 208 + Math.sin(a) * r * 0.68;
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="2" transform="rotate(${(j * 37) % 180} ${x} ${y})" fill="${['#f1dbaa', '#fff0cb', '#debc78'][j % 3]}"/>${j % 12 === 0 ? `<rect x="${x}" y="${y}" width="8" height="5" rx="1" fill="${j % 24 ? '#e17d32' : '#59904e'}"/>` : ''}`;
}).join('');
const rice = `${plate}<ellipse cx="280" cy="220" rx="137" ry="93" fill="#c4a66c"/>${riceGrains}<path d="m238 165 11-10 19 13-14 11zM322 239l15-9 11 5-13 12z" fill="#507d47"/>${bowl(432, 292, '#bd623b', 30)}`;
const meals = `${plate}<path d="M119 149Q290 116 449 155L439 300Q291 325 123 286Z" fill="#5f8d50"/><path d="m120 217 315 3M283 137l-2 168" stroke="#94b275" stroke-width="2"/>${riceGrains}${bowl(153, 157, '#e3af3b', 37)}${bowl(412, 170, '#ad5628', 38)}${bowl(417, 271, '#f5f1d5', 34)}${bowl(155, 275, '#aa603a', 28)}`;
const idli = `${plate}${bowl(135, 277, '#be6d29', 40)}${bowl(428, 270, '#e2e6bf', 36)}${[
  [235, 167],
  [324, 230],
  [211, 259],
]
  .map(
    ([x, y]) =>
      `<ellipse cx="${x}" cy="${y + 6}" rx="66" ry="43" fill="#dbddc9"/><ellipse cx="${x}" cy="${y}" rx="65" ry="42" fill="#fffcec"/><ellipse cx="${x - 12}" cy="${y - 10}" rx="28" ry="15" fill="#fff" opacity=".6"/>`,
  )
  .join('')}`;
const samosa = `${plate}${[
  [210, 202, -12],
  [339, 216, 13],
]
  .map(
    ([x, y, a]) =>
      `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-75 55Q-31 -28 3-78Q14-83 28-47L81 55Q4 92-75 55Z" fill="#c68a33" stroke="#a16822" stroke-width="3"/><path d="M3-75-4 55l82 0" fill="#e5b55c"/><path d="m-4 55 8-122" stroke="#f3cf84" stroke-width="3"/>${Array.from({ length: 20 }, (_, j) => `<circle cx="${((j * 23) % 80) - 36}" cy="${((j * 19) % 70) - 15}" r="2" fill="#a76a28" opacity=".4"/>`).join('')}</g>`,
  )
  .join('')}${bowl(422, 301, '#56854e', 27)}`;
const chai = `<ellipse cx="282" cy="322" rx="137" ry="31" fill="#d0b597" opacity=".4"/><ellipse cx="280" cy="312" rx="112" ry="32" fill="#f9f5e8"/><path d="M355 153q82-4 62 62-16 44-67 20" fill="none" stroke="#eee3cf" stroke-width="22"/><path d="M185 146h180l-17 137q-64 54-145 0Z" fill="#f8f0dc" filter="url(#s)"/><ellipse cx="275" cy="148" rx="90" ry="30" fill="#d9c29d"/><ellipse cx="275" cy="148" rx="79" ry="23" fill="#ad6b32"/><path d="M230 145q42-17 87 2" fill="none" stroke="#dbac73" stroke-width="5"/><path d="M242 99q-26-26 0-51M281 91q27-28 1-54M318 102q-25-27 0-51" stroke="#fff" stroke-width="8" fill="none" opacity=".7"/><path d="m135 322 27-36 14 4-26 38Z" fill="#a58250"/>`;
const lime = `<ellipse cx="280" cy="339" rx="104" ry="24" fill="#6c865b" opacity=".15"/><path d="M208 95h147l-18 218q-54 32-108 0Z" fill="#eaf4da" stroke="#b3c8a0" stroke-width="4"/><path d="m216 145 11 163q55 26 102 0l12-163Z" fill="#d1e3a6"/>${[0, 1, 2, 3, 4, 5, 6].map((j) => `<circle cx="${240 + ((j * 13) % 70)}" cy="${180 + j * 21}" r="${3 + (j % 3)}" fill="#fff"/>`).join('')}<path d="m309 39-22 210" stroke="#688d64" stroke-width="9"/><circle cx="346" cy="120" r="47" fill="#f3f0b5" stroke="#8ca949" stroke-width="9"/><path d="m346 78v84m-41-42h82m-70-29 58 58m0-58-58 58" stroke="#d3d47b" stroke-width="3"/>`;
for (const [name, body, bg] of [
  ['dosa', dosa, '#efddc6'],
  ['pesarattu', dosa.replaceAll('#edbf6d', '#a8ad65').replaceAll('#d49a42', '#899346'), '#e2e8d0'],
  ['rice', rice, '#e4e8d7'],
  ['meals', meals, '#f0dfc9'],
  ['idli', idli, '#e9e3d7'],
  ['samosa', samosa, '#f0dbc4'],
  ['chai', chai, '#e8cbb0'],
  ['lime', lime, '#e0e8d2'],
])
  fs.writeFileSync(`static/food/${name}.svg`, svg(body, bg));
fs.writeFileSync(
  'static/food/hero.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 480"><path fill="#fff0e4" d="M0 0h650v480H0z"/><path d="M139 110 578 87l28 320-451 29Z" fill="#e4e7cf"/><path d="m162 107 405 300m-380 20L566 90" stroke="#d4d9bb" stroke-width="2"/><g transform="translate(-10 -9) rotate(-8 350 230)">${dosa}</g><g transform="translate(390 160) scale(.47)">${chai}</g><g transform="translate(250 -65) scale(.6)">${rice}</g></svg>`,
);
console.log('9 original SVG illustrations written.');
