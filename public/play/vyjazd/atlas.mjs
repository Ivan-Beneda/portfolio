// An original schematic plan of Javorov. Streets, bridge approaches and
// place names are invented. The route overlay follows the same edges used
// by the scheduling engine. Distances on screen have no physical scale.
import { t, icon, jobId, place, issue, label, find, clock, square, z } from './ui.mjs';
import { itinerary, shiftJobs } from './dispatch.mjs';

const districts = [
  [39, 67, 0, 'H Á J E', 'G R O V E'],
  [245, 208, 0, 'L U H Y', 'M E A D O W S'],
  [533, 55, 0, 'S E V E R', 'N O R T H'],
  [58, 349, -90, 'Z Á P A D', 'W E S T'],
  [639, 205, -90, 'P R I E M Y S E L', 'I N D U S T R Y'],
  [165, 455, 0, 'J U H', 'S O U T H'],
  [433, 389, 0, 'P R Í S T A V', 'H A R B O U R'],
];
const water =
  'M382 -16 C371 31 416 46 391 108 Q369 154 414 195 T423 296 Q400 321 362 328 T298 382 Q282 433 263 505';
const train = 'M535 -34 C470 92 427 74 467 169 C513 290 618 273 689 330 L754 375';
const smallRoads = `M-8 134H75L120 119M74 138V230H104M106 4V43L159 93M28 105L62 96L77 151
 M8 159L71 168 M60 200L16 231 M7 264H112L135 230L160 228
 M16 311L58 311L97 285M30 481L56 446L50 364L88 363L133 333L161 334L206 382
 M167 320V247 M186 237L224 294L282 310 M185 203L260 203
 M170 98V174 M185 135H260M302 121H213 M303 29V80L339 115V187L375 224
 M291 -5V39H248L224 91H197 M206 1V89L193 145V181L214 243
 M243 183V160L297 161L305 150V80M263 321H232L215 280
 M303 188V237M345 209L328 227V267H283L248 242 M289 279L353 284L387 310
 M221 382L244 416H285M180 372V436M92 375H137L162 399
 M42 431H9M114 419V469M19 166L27 300M380 411L391 376L365 342
 M408 450L461 425L480 451L535 467 M467 412L411 404
 M387 290L483 340 M456 363L518 304L522 254M549 299L570 366L618 353
 M592 444V378L570 354 M541 452L550 368L519 368 M500 424L499 472 M468 408L510 396
 M570 403L623 446H733 M675 471V376L631 344M683 403L716 412
 M455 -10L452 56L500 58H570L624 14H755M517 2V122H483
 M598 3L586 59L587 139H636 M541 87L550 39
 M572 155L581 211L562 230L498 237 M480 221L478 159
 M632 155H711 M575 192H665L701 215 M639 227H702V286L648 312
 M636 260L602 294M421 0L379 43 M310 310L296 321H267M343 464L331 412L379 372
 M258 356L202 356M275 401H226M374 114H276M730 52L673 87V170M683 115L715 98
 M100 58L138 29L184 27L208 12M655 37L702 106
 M345 133L377 146M404 107L470 133M432 164L456 198L482 216`;
const buildings = [
  [202, 51, 4, 2, 13, 6, 0],
  [214, 152, 3, 3, 10, 7, 0],
  [172, 203, 4, 2, 15, 7, 0],
  [122, 223, 2, 2, 16, 6, 0],
  [18, 189, 4, 1, 7, 21, -4],
  [98, 138, 3, 2, 10, 16, -7],
  [230, 276, 6, 2, 6, 13, -13],
  [134, 263, 4, 2, 14, 9, 3],
  [171, 315, 3, 3, 21, 5, 0],
  [295, 203, 3, 3, 11, 7, 0],
  [301, 109, 3, 2, 9, 20, 0],
  [347, 179, 2, 3, 8, 13, -15],
  [106, 354, 2, 3, 19, 7, 0],
  [67, 385, 4, 2, 6, 15, 0],
  [184, 401, 4, 3, 11, 7, 5],
  [228, 426, 2, 3, 9, 7, 5],
  [147, 437, 7, 1, 6, 12, 0],
  [400, 90, 3, 3, 12, 8, 0],
  [479, 34, 2, 2, 13, 7, 0],
  [532, 113, 4, 2, 8, 19, -4],
  [606, 55, 3, 2, 22, 10, 0],
  [633, 131, 3, 2, 19, 11, 0],
  [610, 176, 3, 3, 12, 14, 0],
  [699, 237, 2, 3, 9, 14, 0],
  [553, 252, 4, 1, 12, 16, 0],
  [567, 340, 3, 2, 18, 11, -7],
  [620, 366, 3, 4, 8, 16, -20],
  [465, 306, 4, 2, 13, 8, -40],
  [397, 374, 3, 1, 13, 16, 15],
  [368, 431, 5, 2, 18, 9, 8],
  [456, 465, 5, 1, 14, 8, -10],
  [606, 460, 2, 1, 12, 12, 0],
  [187, 102, 4, 2, 9, 7, 0],
  [297, 14, 5, 2, 10, 8, 0],
  [334, 252, 4, 3, 8, 6, 4],
  [685, 36, 3, 3, 8, 10, 7],
  [510, 185, 3, 2, 10, 7, 0],
  [40, 292, 2, 2, 12, 6, 0],
  [8, 371, 2, 2, 12, 16, -8],
];
function blocks() {
  let out = '';
  for (const [x, y, n, m, w, h, r] of buildings) {
    let inside = '';
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        if ((i * 3 + j + x) % 12 === 0) continue;
        const x0 = i * (w + 5),
          y0 = j * (h + 6);
        const width = w - ((i + j) % 3);
        inside += `M${x0} ${y0}h${width}v${h}h-${width}z`;
      }
    out += `<path transform="translate(${x} ${y}) rotate(${r})" d="${inside}"/>`;
  }
  return out;
}
const neighborhoods = blocks();

function terrain(key) {
  return `<defs>
 <pattern id="trees-${key}" width="19" height="21" patternUnits="userSpaceOnUse"><path d="M3 9l2-4 2 4m5 7 2-4 2 4" fill="none" stroke="#9bbd99" stroke-width="1"/></pattern>
 <pattern id="fields-${key}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0v10" stroke="#a3bf95" stroke-width="1.7"/></pattern>
 <pattern id="grid-${key}" width="80" height="80" patternUnits="userSpaceOnUse"><path fill="none" stroke="#98aaa5" stroke-dasharray="3,7" stroke-width=".6" d="M80 0H0V80"/><path fill="none" d="M4 0H0V4M80 76v4h-4" stroke="#95aaa8" stroke-width="1"/></pattern>
 </defs>
 <path fill="#cee0c0" d="M-25 242L57 172 134 147 146 86 177 65 160 19 234-4H-25ZM-6 335L78 322 62 349 6 420H-8ZM126 344L189 321 235 355 203 379H163L167 399 114 392ZM305 72L345 30 377 22 367 102 337 145 336 110ZM332 315L314 279 375 273 407 255 395 287ZM558 63L635 48 650 12 627-4H540ZM638 377L666 366 710 373 755 406 718 459 683 438Z"/>
 <path fill="url(#trees-${key})" d="M-25 256L62 174 130 155 163 89 190 54 174 -4H-25ZM302 84L336 26 381 8 360 133ZM-4 339L75 323 16 386H-3ZM667 363L762 390 729 443 662 419ZM119 350L204 330 219 376 128 394Z"/>
 <path fill="#e1e3cc" d="M-13 22L83 9 61 48 26 69 3 114ZM-4 344L80 281 53 351ZM566 41L623 11 754 9 742 75 649 61Z"/>
 <path fill="url(#fields-${key})" d="M-13 22L83 9 61 48 26 69 3 114ZM-4 344L80 281 53 351ZM566 41L623 11 754 9 742 75 649 61Z"/>
 <path fill="#e2ded1" stroke="#bdbba9" stroke-width="1" d="M531 212L561 152 638 141 709 175 713 289 661 320 603 278ZM428 371L486 311 556 306 644 378 622 422 505 433 463 404Z"/>
 <g fill="#c6c7bb" stroke="#b1b8b2" stroke-width=".65">${neighborhoods}
 <path d="M36 232h51v22H36zM41 267h37v18H41zM634 249h20v42h-20zM633 224h10v20h-10zM295 247h22v22h-22zM282 67h12v32h-12zM274 82h33v10h-33zM549 80h64v18h-64zM517 310h47v24h-47zM445 166h27v34h-27z"/>
 <circle cx="344" cy="72" r="13"/><circle cx="447" cy="322" r="8"/><circle cx="470" cy="341" r="9"/></g>
 <g transform="translate(454 73) rotate(-8)"><rect x="-15" y="-25" width="71" height="42" rx="19" fill="#d7a594"/><path stroke="#fff9e9" stroke-width="2" fill="#aac999" d="M-5-17h51V9H-5zM21-17V9"/><circle fill="none" stroke="#fff9e9" cx="21" cy="-4" r="5"/></g>
 <path d="${smallRoads}" fill="none" stroke="#c0c6b8" stroke-width="6.5"/>
 <path d="${smallRoads}" fill="none" stroke="#fffef4" stroke-width="4.25"/>
 <path d="${water}" fill="none" stroke="#bfd8bc" stroke-width="50"/>
 <path d="${water}" fill="none" stroke="#78b3c7" stroke-width="33"/>
 <path d="${water}" fill="none" stroke="#9bd1de" stroke-width="30"/>
 <path d="M358 328Q331 343 314 329L303 346 310 361 322 375 348 345ZM413 305L441 304 433 320 465 347 456 360 424 335H390Z" fill="#a2d0db"/>
 <path d="${train}" fill="none" stroke="#a19e92" stroke-width="5"/><path d="${train}" fill="none" stroke="#fff9e8" stroke-width="2.4" stroke-dasharray="9,7"/>
 <path d="M489 250C542 306 615 282 673 333" fill="none" stroke="#a19e92" stroke-width="2"/>
 <g fill="#83928b" font-size="12" font-weight="600">${districts.map(([x, y, a, s, e]) => `<text transform="translate(${x} ${y}) rotate(${a})">${t(s, e)}</text>`).join('')}</g>
 <text font-style="italic" font-family="Georgia,serif" font-size="16" letter-spacing="3.1" fill="#356777" transform="translate(380 125) rotate(71)">Javorka</text>
 <path d="M283 175v12h-12v-12h-12v-12h12v-12h12v12h12v12z" fill="#d88579" transform="translate(-116 -3) scale(.86)"/>
 <path fill="url(#grid-${key})" d="M0 0h720v480H0z"/>`;
}
function line(s, road, start) {
  const a = find(s.stops, road.a),
    b = find(s.stops, road.b);
  let points = [a.x + ',' + a.y, ...(road.bends ? road.bends.split(' ') : []), b.x + ',' + b.y];
  if (start === road.b) points.reverse();
  return 'M' + points.join('L');
}
function journey(s, leg) {
  return leg.nodes
    .slice(1)
    .map((next, i) => {
      const from = leg.nodes[i];
      const road = s.roads.find(
        (e) => (e.a === from && e.b === next) || (e.a === next && e.b === from),
      );
      return road ? line(s, road, from) : '';
    })
    .join('');
}
function graph(s, active, other, key) {
  const streets = s.roads.map((road) => line(s, road)).join('');
  return `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="${streets}" stroke="#b9bbaf" stroke-width="11"/>
 <path d="${streets}" stroke="#fffdf3" stroke-width="8.2"/>
 <path d="${streets}" stroke="#c9c5b7" stroke-width="1" stroke-dasharray="6,8"/>
 ${other ? `<path d="${other}" stroke="#39586f" stroke-width="4.2" stroke-dasharray="8,7"/>` : ''}
 ${active ? `<path d="${active}" stroke="#fffef3" stroke-width="13"/><path d="${active}" stroke="#9d3515" stroke-width="8"/><path d="${active}" stroke="#fc632b" stroke-width="5"/>` : ''}
 </g>
 <g fill="#faf8ef" stroke="#677e83" stroke-width="2">${s.stops.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="5.3"/>`).join('')}</g>`;
}
const labelAt = {
  1: [0, 34],
  2: [15, -22],
  3: [0, 36],
  4: [-5, 37],
  5: [-17, -27],
  6: [15, 36],
  7: [-7, 37],
  8: [0, 37],
  9: [0, 32],
  10: [-8, 37],
  11: [-4, -28],
  12: [18, -29],
  13: [-19, -25],
  14: [0, -26],
  15: [-50, -17],
};
function tags(ctx, selected, jobs, origin, expanded) {
  const s = ctx.s;
  const pointLabels = s.stops.filter((p) =>
    s.book === 'sample'
      ? p.id === 1 ||
        jobs.some((j) => j.site === p.id) ||
        [6, 8, 2, 12].includes(p.id) ||
        p.id === origin
      : p.id === 1 || p.id === origin || p.id === selected || s.stops.length < 12,
  );
  return pointLabels
    .map((p) => {
      const [dx, dy] = s.book === 'sample' ? labelAt[p.id] : [0, p.y > 405 ? -27 : 34];
      const x = Math.max(68, Math.min(652, p.x + dx)),
        y = p.y + dy;
      const words = label(p);
      const strong = p.id === selected || p.id === 1 || p.id === origin;
      return `<text x="${x}" y="${y}" class="${strong ? 'strong' : ''} ${dy < 0 ? 'above' : 'below'}">${words.length > 18 ? words.slice(0, 16) + '…' : words}</text>`;
    })
    .join('');
}
function activeLeg(ctx, j, preview) {
  if (preview?.entry) return preview;
  if (!j?.crew) return null;
  const c = find(ctx.s.crews, j.crew);
  const plan = itinerary(ctx.s, c, shiftJobs(ctx.s, c.id, j.date));
  return { crew: c.id, entry: plan.legs.find((leg) => leg.job === j.id), plan };
}
export function mapView(ctx, j, preview, expanded = false, compare = null) {
  const { s, date } = ctx;
  const key = expanded ? 'large' : 'desk';
  const plan = compare ? null : activeLeg(ctx, j, preview);
  const leg = plan?.entry;
  const trace = (trip) => trip?.legs.map((l) => journey(s, l)).join('') || '';
  const route = compare ? trace(compare.main) : leg ? journey(s, leg) : '';
  const rest = compare
    ? trace(compare.other)
    : plan?.plan.legs
        .filter((l) => l.job !== j.id)
        .map((l) => journey(s, l))
        .join('') || '';
  const day = s.jobs.filter((o) => o.date === date);
  const jobMarkers = new Map();
  for (const o of day) {
    const current = jobMarkers.get(o.site);
    if (!current || o.id === j?.id || (current.id !== j?.id && o.state === 'waiting'))
      jobMarkers.set(o.site, o);
  }
  const show = Array.from(jobMarkers.values());
  const selected = j?.site || 0;
  const markers = show
    .map((o) => {
      const stop = find(s.stops, o.site),
        on = o.id === j?.id;
      const many = day.filter((r) => r.site === o.site);
      const actionId =
        on && many.length > 1
          ? many[(many.findIndex((v) => v.id === o.id) + 1) % many.length].id
          : o.id;
      const fresh = compare?.added.has(o.id),
        missed = compare?.pending.has(o.id);
      const mark = fresh ? '+' : missed ? '×' : '';
      const state = fresh
        ? compare.saved
          ? t('Priradené', 'Booked')
          : t('Návrh', 'Proposed')
        : missed
          ? t('Nezaradené', 'Unplaced')
          : '';
      const marker = `${jobId(o.id)} · ${place(ctx, o.site)} · ${issue(ctx, o)}`;
      return `<button type="button" class="pin state-${o.state} ${on ? 'is-current' : ''} ${fresh ? 'fresh' : missed ? 'unplaced' : ''}" style="left:${stop.x / 7.2}%;top:${stop.y / 4.8}%" data-cmd="${compare ? 'shift-pin' : 'pin'}" data-id="${actionId}" title="${marker}" aria-label="${marker}${state ? ' · ' + state : ''}${many.length > 1 ? t(' · ďalší zásah', ' · next job') : ''}" aria-pressed="${on}"><span>${o.state === 'done' && !on ? icon('tick', 13) : mark + z(o.id, 3)}</span></button>`;
    })
    .join('');
  const depot = s.stops[0];
  const helpName = t('Zväčšiť mapu', 'Expand map');
  const feed = compare
    ? compare.foot
    : leg
      ? `<span class="route-lines">${icon('route', 16)} <b>${clock(leg.leave)}</b><span>${place(ctx, leg.from)} ${icon('next', 16)} ${place(ctx, leg.to)}</span></span><strong>${leg.minutes} min</strong>`
      : `<span>${icon('map', 16)} ${s.book === 'sample' ? t('Modelové mesto Javorov', 'Javorov sample town') : t('Vlastná sieť miest', 'Your network')}</span><span>${t('Schéma', 'Schematic')}</span>`;
  return `<section class="atlas${expanded ? ' expanded' : ''}${compare ? ' route-comparison' : ''}" aria-label="${t('Mapa jázd', 'Route map')}">
  <div class="paper-map" ${compare && expanded ? `tabindex="0" role="region" aria-label="${helpName}"` : ''}>
   <div class="map-inner">
    <svg viewBox="0 0 720 480" aria-hidden="true" focusable="false">
      ${s.book === 'sample' ? terrain(key) : `<defs><pattern id="grid-${key}" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" stroke="#cad1c8" stroke-width="1.1" fill="none"/></pattern></defs><rect width="720" height="480" fill="url(#grid-${key})"/>`}
      ${graph(s, route, rest, key)}
      <g class="tags">${tags(ctx, selected, show, leg?.from, expanded)}</g>
      <g transform="translate(35 55)" fill="#284854"><path d="M0-15 9 11 0 6-9 11z"/><path d="M0-10 6 8 0 4z" fill="#f3f1df"/><text font-weight="600" font-size="14" x="-4" y="-19">${t('S', 'N')}</text></g>
      <g transform="translate(18 460)" fill="#213946" stroke="#fffdf4" stroke-width="3" paint-order="stroke"><text font-family="monospace" font-size="12">${s.book === 'sample' ? 'JVR / 04' : 'TS / 01'}</text></g>
    </svg>
    ${!jobMarkers.has(1) ? `<span aria-hidden="true" class="depot" style="left:${depot.x / 7.2}%;top:${depot.y / 4.8}%">${icon('stock', 15)}</span>` : ''}
    ${markers}
   </div>
   ${expanded || compare ? '' : square('map', helpName, 'zoom')}
  </div>
  <div class="map-foot">${feed}${compare && !expanded ? square('shift-map', helpName, 'zoom') : ''}</div>
 </section>`;
}
