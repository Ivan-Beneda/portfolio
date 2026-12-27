import { posts, lampCount } from '../lib/campaigns.ts';
import { markers, runnerTarget, sections, sectionAt } from '../lib/training.ts';

// Hand sewn banner. The two tails leave the running surface unobstructed.
function Flare({ lit = true }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 30"
      className="lampArt"
      fill="none"
      shapeRendering="crispEdges"
    >
      <path d="M7 6V3h3V1h4v2h3v3h4v3h-2v12h2v3h-7v5h-4v-5H3v-3h2V9H3V6z" fill="#381527" />
      <path d="M9 6V3h6v3m-9 4h12v10H6z" fill={lit ? '#ff8b23' : '#644158'} />
      <path d="M4 7h16v2H4zm0 14h16v2H4zm6 4h4v3h-4z" fill={lit ? '#fbd699' : '#997789'} />
      <path d="M10 10h4v2h2v6h-2v2h-4v-2H8v-6h2z" fill={lit ? '#ffd759' : '#49284a'} />
      {lit && <path d="M12 12v2h2v4h-4v-3h1v-3z" fill="#fffeda" />}
    </svg>
  );
}

function Totem({ t, chapter, open, marks, setChapter, locked }) {
  const nodes = [
    [32, 88],
    [138, 37],
    [175, 133],
    [286, 83],
    [412, 35],
    [431, 137],
    [556, 78],
  ];
  const n = marks.filter((v) => v > 0).length;
  return (
    <section className="posts" aria-label={t('Mapa hliadok', 'Patrol map')}>
      <div className="postTracks">
        <svg viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="#996854" strokeWidth="1.5" opacity=".34">
            {Array.from({ length: 6 }, (_, i) => (
              <path
                key={i}
                d={
                  'M -20 ' +
                  (36 + i * 12) +
                  ' Q27 ' +
                  (22 + i * 12) +
                  ' 94 ' +
                  (77 + i * 12) +
                  ' T215 ' +
                  (82 + i * 13) +
                  ' T352 ' +
                  (54 + i * 15) +
                  ' T482 ' +
                  (21 + i * 12) +
                  ' T630 ' +
                  (24 + i * 12)
                }
              />
            ))}
          </g>
          <path
            d="M32 88 Q72 34 138 37 T286 83 Q360 15 412 35 T556 78 Q500 157 431 137 T286 83 Q230 146 175 133 T32 88"
            fill="none"
            stroke="#74392b"
            strokeWidth="3.5"
            strokeDasharray="4 6"
          />
        </svg>
        {posts.map(({ name }, i) => (
          <button
            type="button"
            key={i}
            disabled={locked || !open(i)}
            style={{ left: nodes[i][0] / 6 + '%', top: nodes[i][1] / 1.7 + '%' }}
            aria-label={i + 1 + ' · ' + t(...name) + ' · ' + marks[i] + '/3'}
            title={t(...name)}
            data-complete={marks[i] > 0}
            aria-pressed={i === chapter}
            onClick={() => setChapter(i)}
          >
            <span>{i + 1}</span>
            <b aria-hidden="true">{'✦'.repeat(marks[i])}</b>
          </button>
        ))}
      </div>
      <div className="trailCard">
        <small>
          {t('Nočná hliadka', 'Night patrol')} · {n}/7
        </small>
        <h3>{t(...posts[chapter].name)}</h3>
        <p>{t(...posts[chapter].brief)}</p>
        <p>
          {t(
            'Dohraj úsek pre prvú hviezdu. Dva lampáše dajú druhú, všetky tri bez návratu tretiu.',
            'Finish for one star, carry two lamps for a second, or get all three without a restart.',
          )}
        </p>
      </div>
    </section>
  );
}

function Cause({ s, t }) {
  if (s.win)
    return s.path
      ? t(...posts[s.chapter].letter)
      : t('Za tebou zostali všetky prekážky.', 'All obstacles cleared.');
  return (
    {
      gap: t('Druhý skok použi až nad priepasťou.', 'Save the second leap for the gap.'),
      beam: t('Počas prechodu pod trámami drž ↓.', 'Hold ↓ all the way through the rafters.'),
      thorn: t('Začni skákať o pár krokov skôr.', 'Take off a few steps earlier.'),
      fire: t('Preskoč plameň aj jeho najvyšší jazyk.', 'Clear the highest tip of the flames.'),
    }[s.fault] ?? t('Skús druhý skok pri klesaní.', 'Use the second jump as you fall.')
  );
}

export default function Trail({
  t,
  canvas,
  tools,
  modeButtons,
  controls,
  training,
  campaign,
  chapter,
  marks,
  setChapter,
  open,
  part,
  setPart,
  courses,
  score,
  actions,
  run,
  ready,
  review,
  done,
  s,
  hud,
  start,
  title,
  playText,
  attemptReview,
  workshop,
  instructions,
  settings,
  storageFailure,
  stars,
  trainingOptions,
  touch,
  replay,
}) {
  const partIndex = s?.path
    ? s.path.ticks.slice(1, -1).filter((tick) => s.tick >= tick).length
    : training
      ? part
      : sectionAt(s?.tick ?? 0);
  const target = training ? sections[part + 1] : (s?.path?.end ?? sections[4]);
  const obstacle = s && !s.path ? runnerTarget(s, markers[training ? part + 1 : 4]) : null;
  const time = Math.max(0, Math.ceil((target - (s?.tick ?? 0)) / 60));
  return (
    <>
      <div className="trailRope" aria-hidden="true" />
      <div className="screen ember" data-live={run || review}>
        {canvas}
        <div className="watchTools">{tools}</div>
        {(run || review) && s && (
          <div className="skyScore instruments">
            <div className="trailLoot">
              {campaign ? (
                [0, 1, 2].map((n) => <Flare key={n} lit={!!(s.lights & (1 << n))} />)
              ) : (
                <>
                  <b>◆</b> {s.taken.size}
                </>
              )}
              {campaign && <span className="visuallyHidden">{lampCount(s.lights)} / 3</span>}
            </div>
            <div className="splitFlag">
              <i />
              {String(partIndex + 1).padStart(2, '0')} · {time}s
            </div>
          </div>
        )}
        {!run && !review && (
          <div className="scrim marchScrim" data-end={done}>
            <div className="flagCloth">
              <span className="flagStitch" aria-hidden="true">
                ✦ &nbsp; ◆ &nbsp; ✦
              </span>
              <span className="flagLocation">
                {campaign ? '0' + (chapter + 1) : '0' + (partIndex + 1)} &nbsp; {title}
              </span>
              {ready ? (
                <strong className="runLogo">
                  EMBER <span>RUN</span>
                </strong>
              ) : (
                <strong>
                  {!done
                    ? t('Pauza', 'Paused')
                    : s?.win
                      ? t('Na vrchole', 'Trail clear')
                      : t('Koniec behu', 'Run over')}
                </strong>
              )}
              {campaign && done && s?.win ? (
                <b className="routeStars">
                  {'✦'.repeat(stars)}
                  {'✧'.repeat(3 - stars)}
                </b>
              ) : null}
              <button type="button" className="trailStart" onClick={start}>
                <span aria-hidden="true">▶</span>
                {playText}
              </button>
              {campaign && done && !s?.win && s?.saveAt > 0 && (
                <button className="campAgain" onClick={() => controls.current.checkpoint()}>
                  {t('Od vlajky', 'From flag')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {run && s && (
        <div className="onTrack" aria-hidden="true">
          <span>
            {s.slide ? t('Sklz', 'Slide') : t('Skoky', 'Jumps') + ' ' + (2 - s.jumps) + '/2'}
          </span>
          <span>
            {training
              ? obstacle == null
                ? '—'
                : Math.round(Math.max(0, obstacle)) + ' px'
              : campaign
                ? t('Lampáše', 'Lamps') + ' ' + lampCount(s.lights) + '/3'
                : t('Skóre', 'Score') + ' ' + s.score}
          </span>
          <span>{title}</span>
        </div>
      )}
      {review ? replay : touch}
      {done && s && (
        <div className="runReport">
          <p role="status">
            <Cause s={s} t={t} /> · {(hud.frame / 60).toFixed(2)} s
          </p>
          {actions}
          {attemptReview}
        </div>
      )}
      <div className="campFooter">
        <div className="routeRow">
          {modeButtons}
          {training && (
            <select
              disabled={run}
              value={part}
              aria-label={t('Úsek', 'Section')}
              onChange={(e) => setPart(+e.target.value)}
            >
              {courses.map((v, i) => (
                <option value={i} key={i}>
                  {i + 1} · {t(...v)}
                </option>
              ))}
            </select>
          )}
          {trainingOptions}
          {score}
        </div>
        {campaign && !run && !review && (
          <Totem {...{ t, chapter, open, marks, setChapter, locked: false }} />
        )}
        {storageFailure}
        {instructions}
        {settings}
        {workshop}
      </div>
    </>
  );
}
