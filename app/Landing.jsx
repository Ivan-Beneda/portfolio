import { approach } from '../lib/training.ts';
import { surveys } from '../lib/campaigns.ts';

function RateDial({ t, value, limit }) {
  // The left side of the dial is climb. A sector and a mechanical mark
  // both indicate the maximum touchdown rate, even without colour.
  const degrees = (v) => Math.min(126, Math.max(-126, v * 26));
  return (
    <svg viewBox="0 0 174 158" className="rateDial" aria-hidden="true">
      <circle cx="87" cy="79" r="77" fill="#141619" stroke="#828580" strokeWidth="2" />
      <circle cx="87" cy="79" r="72.5" fill="#292b2c" stroke="#0f1111" strokeWidth="4" />
      <circle cx="87" cy="79" r="68" fill="#1e2224" />
      <path d="M87 14 A65 65 0 0 1 139.6 117.2" stroke="#cd532f" strokeWidth="5" fill="none" />
      <path
        d={
          'M87 14 A65 65 0 0 1 ' +
          (87 + 65 * Math.sin((degrees(limit) * Math.PI) / 180)) +
          ' ' +
          (79 - 65 * Math.cos((degrees(limit) * Math.PI) / 180))
        }
        stroke="#f1dd8d"
        strokeWidth="5"
        fill="none"
      />
      {Array.from({ length: 41 }, (_, i) => (
        <path
          key={i}
          d={i % 5 === 0 ? 'M87 15v11' : 'M87 16v5'}
          stroke="#efead8"
          strokeWidth={i % 5 === 0 ? 2.4 : 1.2}
          transform={'rotate(' + degrees((i - 20) / 5) + ' 87 79)'}
        />
      ))}
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => (
        <text
          key={n}
          x={87 + 43 * Math.sin((degrees(n) * Math.PI) / 180)}
          y={83 + 43 * Math.cos(((degrees(n) + 180) * Math.PI) / 180)}
          textAnchor="middle"
          fill="#f3edde"
          fontFamily="Plex, monospace"
          fontSize="13"
        >
          {n}
        </text>
      ))}
      <path d="M80 9h14l-7 12z" fill="#fff1b1" transform={'rotate(' + degrees(limit) + ' 87 79)'} />
      <text x="87" y="115" fontSize="11" fill="#dfdccd" letterSpacing="2" textAnchor="middle">
        {t('KLESANIE', 'DESCENT')}
      </text>
      <path
        d="M83 96l2-76h4l2 76z"
        fill="#fdf2d2"
        stroke="#242523"
        strokeWidth="1.2"
        transform={'rotate(' + degrees(value) + ' 87 79)'}
      />
      <circle cx="87" cy="79" r="8" fill="#77736a" stroke="#1b1e20" strokeWidth="3" />
    </svg>
  );
}

function Guidance({ s, t, ready, hold }) {
  if (!s?.site) return <div className="instruments moduleMeter" />;
  const a = approach(s);
  const fuel = Math.ceil((100 * s.fuel) / s.site.fuel);
  const low = a.height < 108;
  const warn = (!a.vertical || !a.lateral || !a.inRange) && low;
  const text = s.done
    ? s.win
      ? t('Plocha', 'Contact')
      : s.landed
        ? t('Bez dát', 'No data')
        : t('Stop', 'Stop')
    : ready
      ? t('Pripravený', 'Standby')
      : warn
        ? t('Pozor', 'Caution')
        : a.inRange
          ? t('V osi', 'Aligned')
          : t('Prelet', 'Transit');
  const drift = Math.min(100, Math.max(0, 50 + 13 * s.vx));
  const pct = Math.min(100, Math.max(0, 50 + a.delta / 8));
  return (
    <aside className="instruments moduleMeter" aria-label={t('Prístroje', 'Instruments')}>
      <div className="flightAnnunciator" data-warn={warn || (s.done && !s.win)}>
        <i aria-hidden="true" />
        {text}
      </div>
      <div className="heightDigits">
        <span>{t('VÝŠKA', 'ALT')}</span>
        <strong>{String(Math.round(a.height)).padStart(3, '0')}</strong>
      </div>
      <RateDial t={t} limit={s.site.limit} value={s.vy} />
      <div className="verticalStatus" data-warn={!a.vertical}>
        <span>{t('Klesanie', 'Sink')}</span>
        <b>{s.vy.toFixed(2)}</b>
        <span>/ {s.site.limit}</span>
      </div>
      <div className="lateralTape" data-warn={!a.lateral}>
        <div>
          <span>{t('Posun', 'Drift')}</span>
          <b>{s.vx.toFixed(2)}</b>
        </div>
        <i>
          <em style={{ left: drift + '%' }} />
        </i>
      </div>
      <div className="lateralTape fix" data-locked={a.inRange}>
        <div>
          <span>{t('Plocha', 'Pad')}</span>
          <b>
            {a.inRange
              ? t('V osi', 'Lock')
              : (a.delta < 0 ? '← ' : '→ ') + Math.round(Math.abs(a.delta))}
          </b>
        </div>
        <i>
          <em style={{ left: pct + '%' }} />
        </i>
      </div>
      <div className="propGauge" data-warn={fuel < 20}>
        <div>
          <span>{t('Palivo', 'Fuel')}</span>
          <b>{fuel}%</b>
        </div>
        <i>
          <em style={{ width: fuel + '%' }} />
        </i>
      </div>
      {s.survey && (
        <div className="spectrum">
          <span>{hold ? t('Výška AUTO', 'ALT HOLD') : 'MAN'}</span>
          <span>
            {t('Vzorky', 'Fixes')}{' '}
            <b>
              {s.signals}/{s.survey.rings.length}
            </b>
          </span>
          <span>{s.wind === 0 ? '—' : s.wind < 0 ? '←' : '→'}</span>
        </div>
      )}
    </aside>
  );
}

function SurveySelector({ t, chapter, open, marks, setChapter, run }) {
  return (
    <div className="surveySelector">
      <div className="radioBank" role="group" aria-label={t('Letový plán', 'Flight plan')}>
        {surveys.map(({ title }, i) => (
          <button
            type="button"
            aria-label={t(...title) + ' · ' + marks[i] + '/3'}
            key={i}
            title={t(...title)}
            onClick={() => setChapter(i)}
            disabled={run || !open(i)}
            aria-pressed={i === chapter}
          >
            RX·{i + 1}
            <span aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <i key={n} data-lit={marks[i] >= n} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="surveyCopy">
        <p>
          <b>{t(...surveys[chapter].title)}</b> · {t(...surveys[chapter].log)}
        </p>
        <small>
          {t(
            'Ďalší let vyžaduje všetky signály a bezpečné pristátie. Za 25 % paliva získaš druhý bod, za klesanie do 0,8 a posun pod 0,55 aj tretí.',
            'Recover every signal and land safely to unlock the next flight. Keep a quarter of your fuel for a second pip. Add a descent at or below 0.8 with drift under 0.55 for all three.',
          )}
        </small>
      </div>
    </div>
  );
}

export default function Landing({
  t,
  tools,
  canvas,
  stage,
  setStage,
  settings,
  modeButtons,
  score,
  storageFailure,
  campaign,
  training,
  hold,
  chapter,
  open,
  marks,
  setChapter,
  run,
  ready,
  review,
  done,
  missions,
  title,
  s,
  hud,
  playText,
  start,
  replay,
  touch,
  debrief,
  instructions,
  loading,
  actions,
  attemptReview,
  workshop,
  trainingOptions,
  stars,
}) {
  const fix = campaign ? 'RX·0' + (chapter + 1) : 'L·0' + (stage + 1);
  const target =
    run && campaign && s?.survey
      ? s.signals === s.survey.rings.length
        ? t('PRISTAŤ', 'LAND')
        : t('SIGNÁL', 'FIX') + ' 0' + (s.signals + 1)
      : '';
  return (
    <>
      <div className="pilotHead">
        <span className="hullId">
          <i aria-hidden="true" />
          <span lang="en" className={target ? 'wideLabel' : undefined}>
            ORNIS <b>/</b> {fix}
          </span>
          {target && <span className="compactTarget">{target}</span>}
        </span>
        {modeButtons}
        {tools}
      </div>
      <div className="pilotGrid">
        <div className="screen luna" data-live={run || review}>
          {canvas}
          <div className="hullMarks" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          {!run && !review && (
            <div className="scrim moduleScrim" data-end={done}>
              <span className="windowFix">
                {fix} &nbsp; {title}
              </span>
              <strong>
                {ready
                  ? 'LUNA DRIFT'
                  : !done
                    ? t('Pauza', 'Paused')
                    : s?.win
                      ? t('Kontakt', 'Contact')
                      : s?.landed
                        ? t('Chýba signál', 'Missing data')
                        : t('Tvrdé pristátie', 'Hard landing')}
              </strong>
              <button onClick={start} type="button" className="moduleStart">
                <i aria-hidden="true" />
                {playText}
              </button>
              {loading === 'loading' && (
                <small role="status">{t('Načítavam povrch…', 'Loading terrain…')}</small>
              )}
            </div>
          )}
          {target && <div className="surveyNumeral">{target}</div>}
        </div>
        <Guidance {...{ s, t, stage, ready, hold }} />
      </div>
      <div className="consoleShelf">
        {!campaign && (
          <select
            disabled={run}
            aria-label={t('Pristátie', 'Landing')}
            value={stage}
            onChange={(e) => setStage(+e.target.value)}
          >
            {missions.map((names, i) => (
              <option value={i} key={i}>
                {i + 1} · {t(...names)}
              </option>
            ))}
          </select>
        )}
        {campaign && (
          <span className="stationStamp">
            {fix} · {title}
          </span>
        )}
        {review ? replay : touch}
        {score}
        {trainingOptions}
      </div>
      {done && s?.site && (
        <div className="runReport">
          <div className="resultStrip">
            <b>
              {fix} · {s.win ? 'OK' : s.landed ? 'RX?' : 'ABORT'}
              {campaign && s.win ? ' · ' + stars + '/3' : ''}
            </b>
            <p role="status">
              {s.landed && !s.win
                ? t(
                    'Bezpečný dotyk, ale chýbajú merania. Preleť postupne cez označené kruhy.',
                    'Soft touchdown but missing readings. Visit the marked circles in order.',
                  )
                : debrief(t, s)}
            </p>
            <code>
              {(hud.frame / 60).toFixed(2)} s · ΔX {Math.round(s.x - s.site.pad)} · V{' '}
              {s.vy.toFixed(2)} · H {s.vx.toFixed(2)}
              {s.win && !training ? ' · ' + s.score + ' ' + t('b.', 'pts') : ''}
            </code>
          </div>
          {actions}
          {attemptReview}
        </div>
      )}
      {campaign && !review && !run && (
        <SurveySelector {...{ t, chapter, open, marks, setChapter, run }} />
      )}
      <div className="pilotManual">
        {storageFailure}
        {instructions}
        {settings}
        {workshop}
      </div>
    </>
  );
}
