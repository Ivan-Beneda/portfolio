'use client';
import { useId } from 'react';

// Warehouse section, freight symbols and plotted routes are drawn in the
// same units as the editable plan. The model layer uses Crate Trail art.
export function Warehouse() {
  return (
    <svg
      viewBox="0 0 228 88"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.55"
      className="kitWarehouse"
    >
      <g strokeWidth=".75" opacity=".56" strokeDasharray="3 3">
        <path d="M5 72H225 M37 8V84 M124 8V84 M199 8V84 M0 20H218 M15 83H217" />
      </g>
      <path fill="#f3eddb" d="M11 68V38L48 15L86 38V68ZM86 38L148 23L179 39V68H86Z" />
      <path strokeWidth="3" d="M5 40L48 13L91 40 M85 38L148 20L184 39" />
      <path d="M15 39H81 M21 68V42H75V68 M25 68V46H71V68 M47 46V68 M50 46V68 M27 47L44 65H27L44 47 M52 47L69 65H52L69 47 M13 43H18M13 48H18M13 53H18M13 58H18M13 63H18 M78 43H83M78 48H83M78 53H83M78 58H83M78 63H83" />
      <circle cx="48" cy="29" r="6.5" />
      <path d="M43 29H53M48 24V34" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={'M' + (92 + i * 14) + ' 43h10v13h-10z m0 6h10m-5-6v13'} />
      ))}
      <path d="M97 35H160M104 31H152 M181 65L204 14M181 65L211 26H198 M169 17H219 M171 20H218 M215 20V40q-3 5-6 0 M173 17V22" />
      <path d="M5 69H221 M10 74H218" strokeWidth="2" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d={'M' + (15 + i * 8.6) + ' 75l-2 4'} strokeWidth="2.2" />
      ))}
      <g fill="#b54223" strokeWidth="1.45">
        <path d="M139 55H201V67H139Z M137 56H203" />
        <path d="M144 56V65M157 56V65M170 56V65M183 56V65M196 56V65" />
        <circle cx="149" cy="69" r="4" fill="currentColor" />
        <circle cx="191" cy="69" r="4" fill="currentColor" />
      </g>
    </svg>
  );
}

export function PlanMark({ tile, small = false }) {
  const player = 'pP'.includes(tile),
    box = 'bB'.includes(tile),
    dock = 'oBP'.includes(tile);
  return (
    <svg
      className="kitGlyph"
      viewBox="0 0 48 48"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth="2.2"
      strokeLinejoin="round"
    >
      {tile === 'X' && (
        <g strokeWidth="1.7">
          <path d="M3 3H45V45H3Z M3 11L11 3M3 20L20 3M3 29L29 3M3 38L38 3M5 45L45 5M14 45L45 14M23 45L45 23M32 45L45 32M41 45L45 41" />
          <path d="M2 2H46V46H2Z" strokeWidth="3" />
        </g>
      )}
      {tile === '_' && (
        <path
          d="M5 17V5H17M31 5H43V17M43 31V43H31M17 43H5V31 M24 20V28M20 24H28"
          opacity={small ? 1 : 0.45}
        />
      )}
      {dock && (
        <g className="kitDock">
          <path d="M3 15V3H15M33 3H45V15M45 33V45H33M15 45H3V33" strokeWidth="3" />
          <circle cx="24" cy="24" r="14" />
          <path d="M24 13V35 M13 24H35" strokeWidth="4" />
        </g>
      )}
      {box && (
        <g className="kitBox">
          <path d="M6 6H42V42H6Z" fill="currentColor" />
          <path
            d="M9 10H39V38H9ZM9 10L39 38M9 38L39 10M13 10V38M35 10V38"
            className="kitInk"
            strokeWidth="1.9"
          />
        </g>
      )}
      {player && (
        <g>
          <path d="M5 43V38Q5 30 18 29H30Q43 30 43 38V43Z" className="kitCoat" />
          <path d="M14 16C14 31 18 33 24 33C30 33 34 31 34 16Z" fill="#ffeac1" stroke="#122d43" />
          <path d="M11 18C11 1 37 1 37 18H41V21H7V18Z" fill="#f99447" stroke="#122d43" />
          <path d="M11 18H37M20 13L19 5H29L28 13M19 24V27M29 24V27" stroke="#122d43" />
          <path d="M12 32L15 43M36 32L33 43" stroke="#fff0cd" strokeWidth="3.5" />
        </g>
      )}
      {dock && (box || player) && (
        <g>
          <circle cx="36" cy="12" r="10.5" fill="#13765b" stroke="#fff7d9" />
          <path d="M30 12L35 17L42 8" stroke="#fff7d9" strokeWidth="3.2" />
        </g>
      )}
    </svg>
  );
}

export function Miniature({ tile, edge, facing }) {
  let slot =
    tile === 'X' && !edge
      ? 17
      : tile === 'b'
        ? 8
        : tile === 'B'
          ? 11
          : 'pP'.includes(tile)
            ? facing
            : tile === 'o'
              ? 14
              : -1;
  if (slot < 0) return null;
  const part = (s) => (
    <span
      className="kitSprite"
      aria-hidden="true"
      style={{ backgroundPosition: (s % 6) * 20 + '% ' + Math.floor(s / 6) * 20 + '%' }}
    />
  );
  return (
    <>
      {tile === 'P' && part(14)}
      {part(slot)}
    </>
  );
}

const anchor = (i) => [(i % 7) * 50 + 25, Math.floor(i / 7) * 50 + 25];

export function PenRoute({ result, cursor }) {
  const uid = useId().replaceAll(':', '');
  const points = result.frames.map((frame) => anchor(frame.search(/[pP]/)));
  const selected = Math.min(cursor, points.length - 2);
  const start = points[selected],
    end = points[selected + 1];
  const tail = start.map((value, i) => value + (end[i] - value) * 0.27);
  const endX = start[0] + (end[0] - start[0]) * 0.73,
    endY = start[1] + (end[1] - start[1]) * 0.73;
  const pushing = result.solution[selected] === result.solution[selected]?.toUpperCase();
  return (
    <svg className="kitRoute" viewBox="0 0 350 350" aria-hidden="true">
      <defs>
        <marker
          id={uid + 'head'}
          markerWidth="12"
          markerHeight="13"
          refX="10"
          refY="6.5"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M1 1L11 6.5L1 12Z" stroke="#0e354e" strokeWidth="1.4" fill="#ffdd6a" />
        </marker>
      </defs>
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke="#a9e3eb"
        strokeWidth="3.2"
        strokeDasharray="3 6"
        strokeLinecap="round"
        opacity=".74"
      />
      {cursor > 0 && (
        <polyline
          points={points
            .slice(0, cursor + 1)
            .map((p) => p.join(','))
            .join(' ')}
          fill="none"
          stroke="#ffce73"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".83"
        />
      )}
      {cursor < points.length - 1 && (
        <g>
          <line
            x1={tail[0]}
            y1={tail[1]}
            x2={endX}
            y2={endY}
            stroke="#0e354e"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <line
            x1={tail[0]}
            y1={tail[1]}
            x2={endX}
            y2={endY}
            stroke={pushing ? '#ffc579' : '#ffdd6a'}
            strokeWidth="3.5"
            strokeLinecap="round"
            markerEnd={'url(#' + uid + 'head)'}
          />
        </g>
      )}
    </svg>
  );
}

export function Distances({ survey, focus, change, t }) {
  const labels = ['A', 'B', 'C'];
  const pick = (i) => change(i === focus ? -1 : i);
  return (
    <div className="kitDistance">
      <div>
        <h4>{t('Dostane sa debna do cieľa?', 'Which targets can a crate reach?')}</h4>
        <p>
          {t(
            'Vyber cieľ v tabuľke. Mapa ukáže, koľko posunov by odtiaľ mohla potrebovať jedna debna. Ostatné debny a cestu hráča medzi posunmi výpočet zatiaľ vynechá.',
            'Choose a column. Each tile shows a lower bound on pushes to that target. The estimate ignores the other crates and the walk between pushes.',
          )}
        </p>
        <p>
          {survey.minimum === null
            ? t(
                'Ciele sa nedajú rozdeliť medzi všetky debny.',
                'The crates cannot be assigned distinct targets.',
              )
            : t(
                'Dolná hranica počtu posunov je ',
                'Assigning each crate its own target gives a lower bound of ',
              ) +
              survey.minimum +
              t('.', ' pushes.')}
        </p>
      </div>
      <table>
        <caption>{t('Poradie podľa riadkov zhora', 'Numbered row by row from the top')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('Debna', 'Crate')}</th>
            {survey.zones.map((_, i) => (
              <th key={i} scope="col">
                <button aria-pressed={i === focus} onClick={() => pick(i)}>
                  {t('Cieľ ', 'Target ') + labels[i]}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {survey.table.map((row, k) => (
            <tr key={k}>
              <th scope="row">{k + 1}</th>
              {row.map((n, i) => (
                <td key={i} data-choice={survey.assignment[k] === i} data-focus={focus === i}>
                  {n < 0 ? <span aria-label={t('Nedostupný', 'Unreachable')}>×</span> : n}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
