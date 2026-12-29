'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Clapperboard,
  CirclePlay,
  ListVideo,
  MonitorPlay,
  SkipBack,
  SkipForward,
  Subtitles,
} from 'lucide-react';
import { filmPath, timecode } from '../lib/collection-media.js';
import { activityForFilm } from '../lib/frame-links.js';
import { screenshots, thumbnailUrl } from '../lib/screens.js';
import { Film } from './Film.jsx';
import { route, Share } from './ui.jsx';

const slug = (cut) => cut.p.id;
const matches = (cut, filter) =>
  filter === 'all' || (filter === 'games' ? cut.p.type === 1 : cut.p.type !== 1);
const plainClick = (e) =>
  !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.button === 0;
function still({ p }, en) {
  const keys = screenshots[p.id].map(([key]) => key);
  const preferred =
    p.companion?.poster?.split('/').at(-1).split('.')[0] ||
    (p.id === 'ember' || p.id === 'luna' ? 'play' : 'cover');
  return thumbnailUrl(p.id, keys.includes(preferred) ? preferred : keys[0], en);
}

export function Screening({ programme, cut, onChoose, t, en }) {
  const [filter, setFilter] = useState('all');
  const player = useRef(null),
    rail = useRef(null),
    deck = useRef(null);
  const titles = programme.filter((item) => item.primary);
  const catalogue = titles.filter((item) => matches(item, filter));
  const index = catalogue.findIndex((item) => slug(item) === slug(cut));
  const takes = programme.filter((item) => slug(item) === slug(cut));
  const before = catalogue[(Math.max(0, index) + catalogue.length - 1) % catalogue.length];
  const after = catalogue[(index + 1) % catalogue.length];
  useEffect(() => {
    const list = rail.current;
    const link = list.querySelector('[aria-current=true]');
    if (link && getComputedStyle(list).overflowY === 'auto') {
      const area = list.getBoundingClientRect(),
        pos = link.getBoundingClientRect();
      if (pos.top < area.top || pos.bottom > area.bottom)
        list.scrollTop += pos.top - area.top - (area.height - pos.height) / 2;
    }
  }, [cut.id, filter]);
  function select(e, next, moveFocus = false) {
    if (!plainClick(e)) return;
    e.preventDefault();
    choose(next, moveFocus);
  }
  function choose(next, moveFocus = false) {
    if (cut.id !== next.id) {
      player.current?.close();
      onChoose(next.id);
      history.replaceState(history.state, '', filmPath(next.id, en));
    }
    if (moveFocus)
      requestAnimationFrame(() => {
        const view = deck.current;
        if (!view) return;
        const r = view.getBoundingClientRect();
        if (r.top < 0 || r.top > innerHeight * 0.28)
          view.scrollIntoView({ block: 'start', behavior: 'instant' });
        view.focus({ preventScroll: true });
      });
  }
  function browse(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const links = [...rail.current.querySelectorAll('a')];
    const current = links.indexOf(e.target);
    if (current < 0) return;
    const n = {
      ArrowDown: Math.min(links.length - 1, current + 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: links.length - 1,
    }[e.key];
    if (!Number.isInteger(n)) return;
    e.preventDefault();
    links[n].focus();
  }
  return (
    <main className="wrap cinema" id="screening" tabIndex={-1}>
      <section className="cutStage" ref={deck} tabIndex={-1} aria-labelledby="film-title">
        <div className="cutHeader">
          <div>
            <div className="cutMeta">
              <Clapperboard aria-hidden="true" />
              <span>{cut.tech}</span>
              <span>{cut.web ? t('Web', 'Browser') : 'Windows'}</span>
              <time dateTime={'PT' + cut.length + 'S'}>{timecode(cut.length)}</time>
            </div>
            <h1 id="film-title" aria-live="polite" aria-atomic="true">
              {cut.title}
              {cut.route && <span> {cut.route}</span>}
            </h1>
          </div>
          <div className="cutSteps">
            {[
              [before, SkipBack, t('Predošlý projekt', 'Previous project')],
              [after, SkipForward, t('Ďalší projekt', 'Next project')],
            ].map(([item, Icon, label]) => (
              <a
                key={label}
                href={filmPath(item.id, en)}
                title={label + ' · ' + item.title}
                aria-label={label + ' · ' + item.title}
                onClick={(e) => select(e, item)}
              >
                <Icon aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="playback screeningFilm">
          <Film
            key={cut.id}
            src={cut.video}
            t={t}
            controller={player}
            master={cut.master}
            original={cut.original}
            label={cut.titleLine}
            poster={cut.poster}
          >
            <track
              kind="captions"
              src={cut.caption + 'sk.vtt'}
              srcLang="sk"
              label="Slovenčina"
              default={!en}
            />
            <track
              kind="captions"
              src={cut.caption + 'en.vtt'}
              srcLang="en"
              label="English"
              default={en}
            />
          </Film>
        </div>
        {takes.length > 1 && (
          <div
            className="cutTakes"
            role="group"
            aria-label={t('Ďalšie zábery', 'Other recordings')}
          >
            {takes.map((item) => (
              <a
                key={item.id}
                href={filmPath(item.id, en)}
                aria-current={item.id === cut.id}
                onClick={(e) => select(e, item)}
              >
                {item.route} <time>{timecode(item.length)}</time>
              </a>
            ))}
          </div>
        )}
        <div className="cutActions">
          <a className="primary" href={route(cut.p.id, en) + activityForFilm(cut.id)}>
            <MonitorPlay aria-hidden="true" />
            {t('Otvoriť projekt', 'Open project')}
          </a>
          <Share t={t} key={cut.id} path={filmPath(cut.id, en)} />
          <span>
            <Subtitles aria-hidden="true" /> SK · EN
          </span>
        </div>
        <p className="cutCaption">{cut.p.desc}</p>
        <p className="cutNote">
          {cut.p.id === 'minitrnava-lab'
            ? t(
                'Neoficiálna simulácia s modelovými údajmi. Nahrávka neobsahuje údaje detí.',
                'An independent simulation with sample data. The recording contains no children’s data.',
              )
            : cut.p.note}
        </p>
      </section>
      <aside className="programme" aria-labelledby="program-title">
        <div className="listTop">
          <h2 id="program-title">
            <ListVideo aria-hidden="true" />
            {t('Videá', 'Videos')}
          </h2>
          <span role="status">
            {t('Projektov', 'Projects')} · {catalogue.length}
          </span>
        </div>
        <div
          className="cinemaFilter"
          role="group"
          aria-label={t('Filtrovať videá', 'Filter videos')}
        >
          {[
            ['all', t('Všetky', 'All')],
            ['games', t('Hry', 'Games')],
            ['apps', t('Aplikácie', 'Apps')],
          ].map(([value, label]) => (
            <button
              type="button"
              aria-pressed={filter === value}
              key={value}
              onClick={() => {
                if (rail.current) rail.current.scrollTop = 0;
                setFilter(value);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <ol className="cutList" ref={rail} onKeyDown={browse}>
          {catalogue.map((item) => {
            const active = slug(item) === slug(cut);
            const title = active ? cut : item;
            const count = programme.filter((f) => slug(f) === slug(item)).length;
            return (
              <li key={item.id}>
                <a
                  href={filmPath(title.id, en)}
                  onClick={(e) => select(e, title, true)}
                  aria-current={active}
                >
                  <span className="filmMini">
                    <img
                      src={still(item, en)}
                      alt=""
                      width="96"
                      height="54"
                      loading="lazy"
                      decoding="async"
                    />
                    {active && <CirclePlay aria-hidden="true" />}
                  </span>
                  <span>
                    <b>{title.title}</b>
                    <span>
                      {title.tech}
                      {count > 1 ? ' · ' + count + '×' : ''}
                    </span>
                  </span>
                  <time dateTime={'PT' + title.length + 'S'}>{timecode(title.length)}</time>
                </a>
              </li>
            );
          })}
        </ol>
      </aside>
    </main>
  );
}
