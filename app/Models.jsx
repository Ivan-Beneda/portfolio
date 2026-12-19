'use client';
import { useState, useRef } from 'react';
import { Box, ChevronDown, CodeXml, ExternalLink, X, Scan } from 'lucide-react';

const exhibits = [
  {
    key: 'pip',
    slug: 'copperwake',
    label: ['Pip', 'Pip'],
    game: 'Copperwake',
    src: 'art/hero/courier.py',
    note: [
      'Vyskúšaj rozpätie krídel a pozri si kĺby pri prilbe.',
      'Unfold the wings, then inspect the joints near the helmet.',
    ],
  },
  {
    key: 'tram',
    slug: 'snowline-47',
    label: ['Linka 47', 'Line 47'],
    game: 'Snowline 47',
    src: 'art/railcar/line47.py',
    note: [
      'Otvor dvere električky alebo si priblíž podvozok.',
      'Slide the doors open or look underneath the tram.',
    ],
  },
  {
    key: 'tug',
    slug: 'harbor-shift',
    label: ['Brízka', 'Brízka'],
    game: 'Harbor Shift',
    src: 'Web/art/tug.py',
    note: [
      'Nakloň remorkér a pozri si kormidelňu.',
      'Tilt the tug and take a closer look at the wheelhouse.',
    ],
  },
  {
    key: 'lark',
    slug: 'solstice-drift',
    label: ['Lark', 'Lark'],
    game: 'Solstice Drift',
    src: 'art/lark.py',
    note: [
      'Nakloň lietadlo, priblíž turbínu a zapni drôtenú sieť.',
      'Bank the aircraft, inspect the turbine and reveal its wireframe.',
    ],
  },
];

function ModelView({ item, en, t, onClose }) {
  const name = t(...item.label);
  const src = '/models/?model=' + item.key + '&lang=' + (en ? 'en' : 'sk');
  return (
    <div className="modelStage">
      <div className="modelBar">
        <p>{t(...item.note)}</p>
        <div className="modelActions">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={'/play/meshledger/?lang=' + (en ? 'en' : 'sk') + '&model=' + item.key}
          >
            <Scan aria-hidden="true" />
            {t('Zmerať model', 'Inspect mesh')}
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={'https://github.com/Ivan-Beneda/' + item.slug + '/blob/main/' + item.src}
          >
            <CodeXml aria-hidden="true" />
            {t('Skript pre Blender', 'Blender script')}
          </a>
          <a target="_blank" rel="noopener noreferrer" href={src}>
            <ExternalLink aria-hidden="true" />
            {t('Vlastné okno', 'Open separately')}
          </a>
          {onClose && (
            <button type="button" aria-label={t('Zavrieť model', 'Close model')} onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <iframe allowFullScreen src={src} title={t('3D model', '3D model') + ' · ' + name} />
    </div>
  );
}

export function ModelDetail({ slug, en, t }) {
  const item = exhibits.find((d) => d.slug === slug);
  const [open, show] = useState(false);
  if (!item) return null;
  return (
    <details className="nativeClip modelDetails" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>
        <Box aria-hidden="true" />
        {t('Prezrieť 3D model', 'Inspect 3D model') + ' · ' + t(...item.label)}
        <span>Blender</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      {open && <ModelView item={item} t={t} en={en} />}
    </details>
  );
}

export function ModelShelf({ en, t }) {
  const [selected, select] = useState('');
  const panel = useRef(null);
  const buttons = useRef({});
  const active = exhibits.find((m) => m.key === selected);
  function open(key) {
    if (selected === key) {
      select('');
      return;
    }
    select(key);
    requestAnimationFrame(() => {
      panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      panel.current?.focus({ preventScroll: true });
    });
  }
  const close = () => {
    select('');
    buttons.current[selected]?.focus();
  };
  return (
    <section className="modelShelf" id="modely" aria-labelledby="model-title">
      <div className="toolsHeading">
        <h3 id="model-title">{t('Modely z hier', 'In-game models')}</h3>
        <p>
          {t(
            'Vyber model, otoč ho alebo preskúmaj jeho materiály.',
            'Choose a model to rotate it or inspect its materials.',
          )}
        </p>
      </div>
      <div className="modelButtons">
        {exhibits.map((item) => (
          <button
            type="button"
            key={item.key}
            aria-controls="model-view"
            aria-expanded={item.key === selected}
            ref={(el) => {
              buttons.current[item.key] = el;
            }}
            onClick={() => open(item.key)}
          >
            <img
              src={'/model-' + item.key + '.webp'}
              loading="lazy"
              decoding="async"
              width="720"
              height="405"
              alt=""
            />
            <span className="modelName">
              {t(...item.label)}
              <Box aria-hidden="true" />
            </span>
            <span className="modelGame">{item.game}</span>
          </button>
        ))}
      </div>
      <div
        id="model-view"
        hidden={!active}
        tabIndex={-1}
        ref={panel}
        role="region"
        aria-label={
          t('Interaktívny model', 'Interactive model') + (active ? ' · ' + t(...active.label) : '')
        }
        onKeyDown={(e) => {
          if (e.key === 'Escape') close();
        }}
      >
        {active && <ModelView key={active.key} item={active} en={en} t={t} onClose={close} />}
      </div>
    </section>
  );
}
