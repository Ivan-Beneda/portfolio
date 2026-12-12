'use client';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize, Download, QrCode } from 'lucide-react';

export function Lab({ p, t, en }) {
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
          {p.id === 'minitrnava-lab' && (
            <a target="_blank" rel="noopener noreferrer" href={src + '&tab=home'}>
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
  return (
    <section className="playback">
      <video
        src={p.video}
        poster={'/' + p.id + '.webp'}
        controls
        playsInline
        preload={p.embed ? 'none' : 'metadata'}
        aria-label={p.title + t(' · záznam z hry vo Windows', ' · Windows gameplay')}
      >
        {p.captions && (
          <>
            <track kind="captions" src={'/' + p.id + '.sk.vtt'} srcLang="sk" label="Slovenčina" />
            <track
              kind="captions"
              src={'/' + p.id + '.en.vtt'}
              srcLang="en"
              label="English"
              default={t(false, true)}
            />
          </>
        )}
      </video>
      <div>
        <p>
          {p.title} · {p.tech[0]} · Windows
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
      Windows · {p.size}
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
