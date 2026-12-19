'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Maximize,
  Download,
  QrCode,
  Waves,
  Moon,
  Film as Frames,
  ChartNoAxesCombined,
  MapPin,
  Building2,
  Banknote,
  Box,
} from 'lucide-react';
import { Film } from './Film.jsx';

// Shortcuts open an independent tab so trying a scenario keeps the current
// session (for example an unfinished game) in the embedded player.
const shortcuts = {
  meshledger: [Box, '&model=tram', 'Električka 47', 'Tram 47'],
  'harbor-shift': [Moon, '&night=1&shift=9', 'Nočná zmena', 'Night watch'],
  tideglass: [Waves, '&mode=tide', 'Príliv', 'High tide'],
  'atlas-forge': [Frames, '&mode=animation', 'Animácia', 'Animation'],
  kurzovna: [
    ChartNoAxesCombined,
    '&asset=BTC&compare=ETH&range=7D&metric=loss',
    'BTC a ETH',
    'BTC vs ETH',
  ],
  'atlas-obci': [MapPin, '&id=SK031B518042&metric=senior', 'Terchová', 'Terchová'],
  'kompas-ucm': [Building2, '#room=SMS35', 'Učebňa SMS35', 'Room SMS35'],
  'rozpocet-trnavy': [Banknote, '&year=2025&basis=plan', 'Plán a skutočnosť', '2025 variance'],
};

export function Lab({ p, t, en }) {
  const [Icon, query, sk, english] = shortcuts[p.id] || [];
  const frame = useRef(null);
  const src = '/play/' + p.id + '/?lang=' + (en ? 'en' : 'sk');
  const [height, resize] = useState(680),
    [fullscreen, canExpand] = useState(false);
  const take = (h) => {
    if (typeof h === 'number' && Number.isFinite(h) && h > 0)
      resize(Math.max(240, Math.min(4600, Math.ceil(h))));
  };
  useEffect(() => {
    canExpand(!!document.fullscreenEnabled);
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
  }, [src]);
  function loaded() {
    const root = frame.current?.contentDocument?.querySelector('#app');
    if (root) take(root.getBoundingClientRect().height);
  }
  return (
    <div className="labStage">
      <div className="labBand">
        <p>{p.guide}</p>
        <div>
          {Icon && (
            <a className="labShortcut" target="_blank" rel="noopener noreferrer" href={src + query}>
              <Icon aria-hidden="true" />
              {t(sk, english)}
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
        height={height}
        title={p.title}
        allow="fullscreen; gamepad; autoplay"
        allowFullScreen
        src={src}
      ></iframe>
    </div>
  );
}

export function Footage({ p, t }) {
  const mountain = p.id === 'snowline-47';
  const courier = p.id === 'copperwake';
  const hasRoutes = courier || mountain;
  const [alternate, selectRoute] = useState(courier && t(false, true));
  const filename = !alternate ? p.id : courier ? 'copperwake-all' : 'snowline-dawn';
  const routes = mountain
    ? [t('Na hvezdáreň', 'To the observatory'), t('Návrat za svitania', 'Return at dawn')]
    : [t('Priama trasa · SK', 'Direct route · SK'), t('Všetky svetlá · EN', 'All lights · EN')];
  return (
    <section className="playback" aria-label={t('Záznam z hry', 'Gameplay recording')}>
      {hasRoutes && (
        <div
          className="routeFilms"
          role="group"
          aria-label={t('Vybrať záznam', 'Choose recording')}
        >
          {routes.map((label, i) => (
            <button
              type="button"
              aria-pressed={i === Number(alternate)}
              key={label}
              onClick={() => selectRoute(i === 1)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <Film
        key={filename}
        t={t}
        src={alternate ? '/' + filename + '.mp4' : p.video}
        poster={'/' + filename + '.webp'}
        label={p.title + t(' · záznam z hry vo Windows', ' · Windows gameplay')}
      >
        {p.captions && (
          <>
            <track
              kind="captions"
              src={'/' + filename + '.sk.vtt'}
              srcLang="sk"
              label="Slovenčina"
              default={alternate && t(true, false)}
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
          {p.title} · {p.tech[0]} · Windows{hasRoutes && ' · ' + routes[Number(alternate)]}
        </p>
        <small>{p.note}</small>
      </div>
    </section>
  );
}

export function WindowsRelease({ p, t }) {
  return (
    <a className="primary windowsRelease" href={p.download} target="_blank" rel="noreferrer">
      <Download />
      <span>
        {p.id === 'meshledger' ? 'Windows CLI' : 'Windows'}
        <span className="releaseSize">
          <span aria-hidden="true"> · </span>
          {p.size}
        </span>
      </span>
    </a>
  );
}

export function CoverFilm({ p }) {
  const ref = useRef(null);
  function film(node) {
    if (
      !node ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !matchMedia('(hover: hover)').matches
    )
      return;
    if (navigator.connection?.saveData) return;
    if (!node.src) node.src = p.clip || p.video;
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
    const go = () => film(v),
      stop = () => {
        v.pause();
        v.classList.remove('visible');
      };
    link.addEventListener('pointerenter', go);
    link.addEventListener('pointerleave', stop);
    link.addEventListener('focus', go);
    link.addEventListener('blur', stop);
    return () => {
      link.removeEventListener('pointerenter', go);
      link.removeEventListener('pointerleave', stop);
      link.removeEventListener('focus', go);
      link.removeEventListener('blur', stop);
    };
  }, []);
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
