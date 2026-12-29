'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Maximize,
  Download,
  QrCode,
  Waves,
  Mail,
  Flower2,
  Flag,
  Moon,
  Film as Frames,
  ChartNoAxesCombined,
  Grid3X3,
  MapPin,
  Building2,
  Banknote,
  Route,
  Bus,
  Orbit,
  ChartColumn,
  Box,
  MonitorPlay,
  Scale,
  Cpu,
  CircuitBoard,
  Files,
  Radio,
  BookOpen,
  Languages,
} from 'lucide-react';
import { Film } from './Film.jsx';
import { FirstSteps } from './FirstSteps.jsx';
import { footage, originals } from '../lib/films.js';
import { filmTechnology, preferredFilm } from '../lib/collection-media.js';
import { studyFilm } from '../lib/frame-links.js';

// Shortcuts open an independent tab so trying a scenario keeps the current
// session (for example an unfinished game) in the embedded player.
const shortcuts = {
  'amber-circuit': [Flag, '&mode=endurance', 'Nočná šestka', 'Night Six'],
  kolobeh: [BookOpen, '&week=seminar', 'Dve učebnice pre ôsmich', 'Two books for eight people'],
  vydajna: [QrCode, '&demo=return', 'Vrátenie súpravy', 'Return a kit'],
  pathsmith: [Route, '&view=convoy', 'Skupina na moste', 'Convoy experiment'],
  'prestup-bk': [Bus, '&view=delay', 'Stihnem prestup?', 'Will I make it?'],
  'orbit-workshop': [Orbit, '&view=transfer', 'Okno odletu', 'Launch window'],
  'economy-lab': [ChartColumn, '&view=deadline', 'Termín v hre', 'Deadline experiment'],
  'ink-trail': [
    BookOpen,
    '&book=signal&view=parallel',
    'Jedenásť minút v dvoch jazykoch',
    'Eleven Minutes in two languages',
  ],
  'montio-workflow': [Files, '&view=documents', 'Kontrola dokladov', 'Document review'],
  switchboard: [Cpu, '&job=3', '03 · Stratený klon', '03 · Missing clone'],
  'echo-crossing': [Moon, '&room=13', '13 · Príliv svetiel', '13 · Lantern tides'],
  rezia: [MonitorPlay, '&view=crew&team=4', 'Monitor obrazovej réžie', 'Video department monitor'],
  vyjazd: [Route, '&view=shift', 'Plánovač zmeny', 'Shift planner'],
  vetrisko: [BookOpen, '&story=1', 'Režim príbehu pre novú cestu', 'Story mode for a new journey'],
  meshledger: [Box, '&model=tram', 'Električka 47', 'Tram 47'],
  'harbor-shift': [Moon, '&night=1&shift=9', '09 · Nočná zmena', '09 · Night watch'],
  tideglass: [Waves, '&mode=tide', 'Príliv', 'High tide'],
  'atlas-forge': [Frames, '&mode=clips', 'Klipy robota Rivet', 'Rivet animation clips'],
  kurzovna: [
    ChartNoAxesCombined,
    '&asset=BTC&compare=ETH&range=7D&metric=loss',
    'BTC a ETH',
    'BTC vs ETH',
  ],
  'atlas-obci': [
    MapPin,
    '&view=peers&id=SK031B518042&metric=senior',
    'Podobné obce',
    'Similar municipalities',
  ],
  'mestsky-servis': [Files, '&view=triage', 'Zmena dispečera', 'Dispatcher shift'],
  'island-lab': [Waves, '&view=rivers', 'Povodia a potoky', 'Basins and streams'],
  'kompas-ucm': [Building2, '#from=herdu&to=vjame', 'Stíham presun?', 'Time between classes'],
  'semester-fpv': [Building2, '&view=transfers', 'Skontrolovať presuny', 'Check transfers'],
  'kota-terrain': [Box, '&view=tile', 'Otvoriť 3D výrez', 'Open 3D tile'],
  'rozpocet-trnavy': [Banknote, '&year=2025&basis=plan', 'Plán a skutočnosť', '2025 variance'],
};

export function Lab({ p, t, en }) {
  const [Icon, query, sk, english] = shortcuts[p.id] || [];
  const frame = useRef(null);
  const src = '/play/' + p.id + '/?lang=' + (en ? 'en' : 'sk');
  const hostFit = p.id === 'vetrisko';
  const [height, resize] = useState(null),
    [fullscreen, canExpand] = useState(false);
  const take = (h) => {
    if (typeof h === 'number' && Number.isFinite(h) && h > 0)
      resize(Math.max(240, Math.min(4600, Math.ceil(h))));
  };
  useEffect(() => {
    canExpand(!!document.fullscreenEnabled);
    if (hostFit) {
      // An embedded canvas cannot infer the host's orientation from its own old height.
      const target = frame.current;
      let redraw = 0,
        previous = innerWidth,
        lastTop = Infinity;
      const position = () => {
        lastTop = target.getBoundingClientRect().top;
      };
      const fit = () => {
        if (document.fullscreenElement) return;
        const aligned = Math.abs(lastTop) < 20;
        const turning = previous !== innerWidth;
        previous = innerWidth;
        if (!turning || (!aligned && document.activeElement !== target)) return;
        cancelAnimationFrame(redraw);
        redraw = requestAnimationFrame(() => {
          const box = target.getBoundingClientRect();
          if (box.bottom > 0 && box.top < innerHeight)
            target.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
      };
      const focus = () => {
        if (document.fullscreenElement === target) {
          target.contentDocument?.querySelector('#valley')?.focus({ preventScroll: true });
        } else if (!document.fullscreenElement && document.activeElement === target) {
          target.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      };
      position();
      document.addEventListener('fullscreenchange', focus);
      addEventListener('scroll', position, { passive: true });
      addEventListener('resize', fit);
      return () => {
        cancelAnimationFrame(redraw);
        removeEventListener('resize', fit);
        removeEventListener('scroll', position);
        document.removeEventListener('fullscreenchange', focus);
      };
    }
    const measure = (event) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.kind !== 'lab-height'
      )
        return;
      take(event.data.value);
    };
    addEventListener('message', measure);
    // The embedded app can finish loading and post its height before React
    // hydrates the host. Read its current height after subscribing as well.
    loaded();
    addEventListener('pageshow', loaded);
    return () => {
      removeEventListener('message', measure);
      removeEventListener('pageshow', loaded);
    };
  }, [src, hostFit]);
  function loaded() {
    if (hostFit) return;
    const doc = frame.current?.contentDocument;
    // A data-backed application can still be showing a small loading message.
    // Wait for its own measurement instead of fitting the host to that message.
    const root = doc?.querySelector('#app');
    if (root && doc.body?.dataset.ready === 'true') take(root.getBoundingClientRect().height);
  }
  return (
    <div
      className={hostFit ? 'labStage fitValley' : 'labStage'}
      data-initial={!hostFit && !height ? p.id : undefined}
    >
      <div className="labBand">
        {p.type === 1 ? (
          <FirstSteps p={p} t={t} en={en} />
        ) : (
          <p>{p.guide}</p>
        )}
        <div>
          {Icon && (
            <a className="labShortcut" target="_blank" rel="noopener noreferrer" href={src + query}>
              <Icon aria-hidden="true" />
              {t(sk, english)}
            </a>
          )}
          {p.id === 'prestup-bk' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&view=compare'}
            >
              <Route aria-hidden="true" />
              {t('Porovnať príjazdy', 'Compare arrival times')}
            </a>
          )}
          {p.id === 'rozpocet-trnavy' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&view=changes&year=2025&group=programme&focus=transport'}
            >
              <ChartColumn aria-hidden="true" />
              {t('Rozklad zmien', 'Budget changes')}
            </a>
          )}
          {p.id === 'ink-trail' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&view=translate'}
            >
              <Languages aria-hidden="true" />
              {t('Preložiť príbeh', 'Translate a story')}
            </a>
          )}
          {p.id === 'atlas-obci' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={
                src +
                '&view=peers&id=SK0233500011&from=2015&to=2025&metric=change&band=25&within=national&peer=SK0217506745'
              }
            >
              <ChartColumn aria-hidden="true" />
              {t('Nitra v dvoch obdobiach', 'Nitra across two periods')}
            </a>
          )}
          {p.id === 'vyjazd' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&view=stock'}
            >
              <Box aria-hidden="true" />
              {t('Sklad materiálu', 'Materials store')}
            </a>
          )}
          {p.id === 'meshledger' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&example=relay'}
            >
              <Radio aria-hidden="true" />
              {t('Rádio Relay R18', 'Relay R18 radio')}
            </a>
          )}
          {p.id === 'kurzovna' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&view=day&currency=EUR'}
            >
              <Grid3X3 aria-hidden="true" />
              {t('Denná mapa', 'Day map')}
            </a>
          )}
          {p.id === 'switchboard' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&gpu=0'}
            >
              <CircuitBoard aria-hidden="true" />
              {t('Schéma 2D', '2D circuit')}
            </a>
          )}
          {p.id === 'atlas-forge' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&mode=animation'}
            >
              <Frames aria-hidden="true" />
              {t('Animácia', 'Animation')}
            </a>
          )}
          {p.id === 'tideglass' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&mode=gardens&bay=1'}
            >
              <Flower2 aria-hidden="true" />
              {t('Záhrady', 'Gardens')}
            </a>
          )}
          {p.id === 'tideglass' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&mode=keepers&bay=4'}
            >
              <Mail aria-hidden="true" />
              {t('Strážcovia', 'Keepers')}
            </a>
          )}
          {p.id === 'minitrnava-lab' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&tab=home'}
            >
              <QrCode />
              {t('Vstup cez QR', 'QR registration')}
            </a>
          )}
          {p.id === 'harbor-shift' && (
            <a
              className="labShortcut"
              target="_blank"
              rel="noopener noreferrer"
              href={src + '&balance=1&shift=1'}
            >
              <Scale /> {t('01 · Protiváha', '01 · Counterweight')}
            </a>
          )}
          {p.id === 'harbor-shift' && (
            <a target="_blank" rel="noopener noreferrer" href={src + '&model=brizka'}>
              <ExternalLink /> {t('3D model', '3D model')}
            </a>
          )}
          {fullscreen && (
            <button
              type="button"
              onClick={() => frame.current?.requestFullscreen().catch(() => canExpand(false))}
            >
              <Maximize />
              {t('Celá obrazovka', 'Fullscreen')}
            </button>
          )}
          <a target="_blank" rel="noopener noreferrer" href={src}>
            <ExternalLink />
            {t('Samostatne', 'Open in tab')}
          </a>
        </div>
      </div>
      <iframe
        ref={frame}
        onLoad={loaded}
        width="100%"
        height={height ?? 680}
        title={p.title}
        allow="fullscreen; gamepad; autoplay"
        allowFullScreen
        src={hostFit ? src + '&fit=host' : src}
      ></iframe>
    </div>
  );
}

export function Footage({ p, t, study }) {
  const recordings = footage[p.id] || [[p.id, p.title, p.title]];
  const routes = recordings.map(([, sk, en]) => t(sk, en));
  const hasRoutes = recordings.length > 1;
  const [picked, selectRoute] = useState(() => {
    const current = p.id === 'frame' ? studyFilm(study) : null;
    const primary = current || preferredFilm(p, t(false, true));
    return Math.max(0, recordings.findIndex(([id]) => id === primary));
  });
  const index = picked < recordings.length ? picked : 0;
  const filename = recordings[index][0];
  return (
    <section
      className="playback"
      data-project={p.id}
      aria-label={
        p.webFilm && p.type !== 1
          ? t('Ukážka práce v aplikácii', 'Application walkthrough')
          : t('Záznam z hry', 'Gameplay recording')
      }
    >
      {hasRoutes && (
        <div
          className="routeFilms"
          role="group"
          aria-label={t('Vybrať záznam', 'Choose recording')}
        >
          {routes.map((label, i) => (
            <button
              type="button"
              aria-pressed={i === index}
              key={label}
              onClick={() => selectRoute(i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <Film
        key={filename}
        t={t}
        src={index ? '/' + filename + '.mp4' : p.video}
        master={!index ? p.master : null}
        original={Object.hasOwn(originals, filename) ? filename : null}
        poster={p.companion?.poster || '/' + filename + '.webp'}
        label={
          (p.companion?.title || p.title) +
          (p.webFilm && p.type !== 1
            ? t(' · ukážka práce v aplikácii', ' · application walkthrough')
            : p.webFilm
              ? t(' · záznam hry v prehliadači', ' · browser gameplay')
              : t(' · záznam z hry vo Windows', ' · Windows gameplay'))
        }
      >
        {p.captions && (
          <>
            <track
              kind="captions"
              src={'/' + filename + '.sk.vtt'}
              srcLang="sk"
              label="Slovenčina"
              default={(index > 0 || p.id === 'protisvit' || p.id === 'medznik') && t(true, false)}
            />
            <track
              kind="captions"
              src={'/' + filename + '.en.vtt'}
              srcLang="en"
              label="English"
              default={t(false, true)}
            />
          </>
        )}
      </Film>
      <div>
        <p>
          {p.companion?.title || p.title} · {filmTechnology(p, filename)} ·{' '}
          {p.webFilm ? t('Web', 'Browser') : 'Windows'}
          {hasRoutes && ' · ' + routes[index]}
        </p>
        <small>{p.note}</small>
        {p.id === 'prestup-bk' && (
          <small>
            <a href="https://www.idsbk.sk/system/open-data/" target="_blank" rel="noreferrer">
              IDS BK
            </a>
            {' · '}
            <a
              href="https://www.arcgis.com/home/item.html?id=aba12fd2cbac4843bc7406151bc66106"
              target="_blank"
              rel="noreferrer"
            >
              Dopravný podnik Bratislava, a. s.
            </a>
            {' · '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY 4.0
            </a>
            {' · '}
            <a href={p.source + '/blob/main/docs/metodika.md'} target="_blank" rel="noreferrer">
              {t('Výpočet prestupov', 'Connection model')}
            </a>
          </small>
        )}
        {p.id === 'medznik' && (
          <small>
            <a href="https://www.skgeodesy.sk/geoportal/inspire/udaje-stiahnutie/" target="_blank" rel="noreferrer">
              DMR 5.0 © ÚGKK SR
            </a>
            {' · '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            {' · '}
            <a href={p.source + '/blob/main/Docs/FieldNotes.md'} target="_blank" rel="noreferrer">
              {t('Vznik doliny a zdroje', 'Making the valley and credits')}
            </a>
          </small>
        )}
        {!index && p.master && (
          <small>
            {t(
              'Po spustení sa video načíta z GitHubu.',
              'The video loads from GitHub when you press play.',
            )}
          </small>
        )}
        <a
          className="sourceFilm"
          href={
            'https://github.com/Ivan-Beneda/portfolio/raw/refs/heads/main/public/' +
            filename +
            '.mp4'
          }
          target="_blank"
          rel="noreferrer"
        >
          <Download aria-hidden="true" />
          {t('Video v pôvodnom rozlíšení', 'Original resolution video')} · GitHub
        </a>
      </div>
    </section>
  );
}

export function WindowsRelease({ p, t }) {
  return (
    <a
      className="primary windowsRelease"
      href={p.download}
      target="_blank"
      rel="noreferrer"
      title={t('Otvoriť vydanie pre Windows na GitHube', 'Open the Windows release on GitHub')}
    >
      <ExternalLink aria-hidden="true" />
      <span>
        {p.id === 'meshledger' ? 'Windows CLI' : 'Windows'}
        <span className="releaseSize">
          <span aria-hidden="true"> · </span>
          {p.size}
        </span>
        <span className="releaseSource">{t('Vydanie na GitHube', 'Release on GitHub')}</span>
      </span>
    </a>
  );
}

export function CoverFilm({ p, source = p.clip || p.video }) {
  const ref = useRef(null);
  function film(node) {
    if (
      !node ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !matchMedia('(hover: hover)').matches
    )
      return;
    if (navigator.connection?.saveData) return;
    if (!node.src) node.src = source;
    node
      .play()
      .then(() => {
        if (!node.paused) node.classList.add('visible');
      })
      .catch(() => {});
  }
  useEffect(() => {
    const v = ref.current,
      link = v.closest('a');
    if (!link || ['protisvit', 'sachta'].includes(p.id)) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let delay;
    const schedule = (byKey) => {
      if (motion.matches || document.hidden) return;
      clearTimeout(delay);
      delay = setTimeout(
        () => {
          if (link.matches(':hover, :focus-visible') && !document.hidden) film(v);
        },
        byKey ? 420 : 280,
      );
    };
    const go = (event) => {
      if (event.pointerType !== 'touch') schedule(event.type === 'focus');
    };
    const stop = () => {
      clearTimeout(delay);
      v.pause();
      v.classList.remove('visible');
    };
    link.addEventListener('pointerenter', go);
    link.addEventListener('pointerleave', stop);
    link.addEventListener('focus', go);
    link.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    window.addEventListener('pagehide', stop);
    motion.addEventListener('change', stop);
    // The server-rendered link may already have the pointer or keyboard focus
    // when the listeners attach. Keep the same dwell time and exit checks.
    if (link.matches(':focus-visible')) schedule(true);
    else if (link.matches(':hover') && matchMedia('(hover: hover)').matches) schedule(false);
    return () => {
      stop();
      link.removeEventListener('pointerenter', go);
      link.removeEventListener('pointerleave', stop);
      link.removeEventListener('focus', go);
      link.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stop);
      window.removeEventListener('pagehide', stop);
      motion.removeEventListener('change', stop);
    };
  }, [source, p.id]);
  return (
    <video
      className="coverFilm"
      ref={ref}
      aria-hidden="true"
      muted
      loop
      playsInline
      preload="none"
    />
  );
}
