'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  BookMarked,
  Check,
  Plus,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { Share } from './ui.jsx';
import { cardPath } from '../lib/collection-media.js';
import { fold, limit, pickPath, shiftPick } from '../lib/picks.js';

function Picker({ projects, initial, t, en, close }) {
  const [picked, choose] = useState(initial);
  const [search, find] = useState('');
  const box = useRef(null),
    input = useRef(null);
  const items = picked.map((id) => projects.find((p) => p.id === id));
  const terms = fold(search).split(/\s+/);
  const others = projects.filter(
    (p) =>
      !picked.includes(p.id) &&
      terms.every((term) =>
        fold(
          [p.title, p.companion?.title, p.desc, p.id, ...p.tech, p.size ? 'Windows' : ''].join(' '),
        ).includes(term),
      ),
  );
  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    input.current?.focus();
    return () => {
      dialog.close();
    };
  }, []);
  const path = pickPath(picked, en);
  const move = (i, d) => {
    choose(shiftPick(picked, i, d));
    requestAnimationFrame(() =>
      box.current?.querySelector('[data-pick-index="' + (i + d) + '"]')?.focus(),
    );
  };
  return (
    <dialog
      ref={box}
      className="picker"
      aria-labelledby="pickTitle"
      onCancel={close}
      onClick={(event) => {
        if (event.target === box.current) {
          const r = box.current.getBoundingClientRect();
          if (
            event.clientY < r.top ||
            event.clientY > r.bottom ||
            event.clientX < r.left ||
            event.clientX > r.right
          )
            close();
        }
      }}
    >
      <div className="pickBody" data-full={picked.length === limit}>
        <div className="pickTop">
          <h2 id="pickTitle">{t('Vlastný výber', 'Your selection')}</h2>
          <button className="square" onClick={close} aria-label={t('Zavrieť', 'Close')}>
            <X />
          </button>
        </div>
        <p>
          {t(
            'Vyber najviac šesť projektov a nastav ich poradie. Odkaz otvorí iba tento výber.',
            'Select up to six projects in the order you want. The link opens just those projects.',
          )}
        </p>
        {items.length > 0 && (
          <ol className="pickOrder">
            {items.map((p, i) => (
              <li key={p.id} data-pick-index={i} tabIndex={-1}>
                <span className="pickIndex">{i + 1}.</span>
                <img src={cardPath(p, en)} alt="" width="58" height="33" />
                <strong>{p.title}</strong>
                <button
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={t('Vyššie', 'Move up') + ' · ' + p.title}
                >
                  <ArrowUp />
                </button>
                <button
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={t('Nižšie', 'Move down') + ' · ' + p.title}
                >
                  <ArrowDown />
                </button>
                <button
                  onClick={() => {
                    choose(picked.filter((id) => id !== p.id));
                    requestAnimationFrame(() => input.current?.focus());
                  }}
                  aria-label={t('Vynechať', 'Remove') + ' · ' + p.title}
                >
                  <X />
                </button>
              </li>
            ))}
          </ol>
        )}
        <label className="pickField">
          <Search aria-hidden="true" />
          <input
            ref={input}
            type="search"
            maxLength="70"
            value={search}
            onChange={(e) => find(e.target.value)}
            placeholder={t('Názov alebo technológia', 'Title or technology')}
            aria-label={t('Filtrovať ponuku', 'Filter the choices')}
          />
        </label>
        <div className="pickRows">
          {picked.length === limit ? (
            <p>
              {t(
                'Výber je plný. Ak chceš pridať ďalší projekt, najprv jeden vynechaj.',
                'You have six projects. Remove one to add another.',
              )}
            </p>
          ) : others.length ? (
            others.map((p) => (
              <button
                key={p.id}
                aria-label={t('Pridať', 'Add') + ' · ' + p.title}
                aria-describedby={p.companion ? 'pick-view-' + p.id : undefined}
                onClick={() => {
                  choose([...picked, p.id]);
                  find('');
                  requestAnimationFrame(() => {
                    if (picked.length + 1 === limit)
                      box.current?.querySelector('.pickBottom a')?.focus();
                    else input.current?.focus();
                  });
                  box.current.querySelector('.pickRows').scrollTop = 0;
                }}
              >
                <img src={cardPath(p, en)} width="68" height="40" alt="" loading="lazy" />
                <span>
                  <strong>{p.title}</strong>
                  {p.companion && (
                    <small id={'pick-view-' + p.id}>
                      {t('Na zábere', 'On screen')} · {p.companion.title}
                    </small>
                  )}
                  <small>{p.tech.slice(0, 3).join(' · ')}</small>
                </span>
                <Plus />
              </button>
            ))
          ) : (
            <p>{t('V ponuke nie je ďalšia zhoda.', 'No other projects match.')}</p>
          )}
        </div>
        <div className="pickBottom">
          <span role="status">
            <Check aria-hidden="true" /> {items.length} / {limit}
          </span>
          {items.length > 0 && <Share t={t} path={path} key={path} />}
          {items.length > 0 ? (
            <a href={path} className="primary">
              {t('Otvoriť výber', 'View selection')}
            </a>
          ) : (
            <button disabled className="primary">
              {t('Otvoriť výber', 'View selection')}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function PickButton({ projects, initial = [], en, t }) {
  const [open, show] = useState(false);
  const opener = useRef(null);
  return (
    <>
      <button
        type="button"
        ref={opener}
        className={initial.length ? 'secondary' : 'pickLaunch'}
        aria-haspopup="dialog"
        title={
          initial.length
            ? t('Upraviť výber', 'Edit selection')
            : t('Vlastný výber', 'Custom selection')
        }
        onClick={() => show(true)}
      >
        <BookMarked aria-hidden="true" />
        {initial.length
          ? t('Upraviť výber', 'Edit selection')
          : t('Vlastný výber', 'Custom selection')}
      </button>
      {open && (
        <Picker
          projects={projects}
          t={t}
          en={en}
          initial={initial}
          close={() => {
            show(false);
            requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </>
  );
}

export function Qr({ url, t, alt }) {
  const [image, show] = useState('');
  useEffect(() => {
    let active = true;
    const script = new URL('/play/minitrnava-lab/uqr.js', location.origin).href;
    import(/* @vite-ignore */ script)
      .then(({ renderSVG }) => {
        if (active)
          show(
            'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderSVG(url, { border: 4 })),
          );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url]);
  return (
    image && (
      <img
        className="sheetQr"
        width="106"
        height="106"
        src={image}
        alt={alt || t('QR kód pre tento výber projektov', 'QR code for this selection')}
      />
    )
  );
}

export function Folio({ t, en, order, projects, children }) {
  const url = pickPath(order, en);
  return (
    <main className="wrap selection folio" id="projekty" tabIndex={-1}>
      <a className="textAction" href={(en ? '/?lang=en&' : '/?') + 'view=all#projekty'}>
        <ArrowLeft />
        {t('Všetky projekty', 'All projects')}
      </a>
      <div className="sheetTitle">
        <div>
          <h1>{t('Výber projektov', 'Selected projects')}</h1>
          <p>
            Ivan Beneda ·{' '}
            {t('Aplikovaná informatika, UCM v Trnave', 'Applied Computer Science, UCM Trnava')}
          </p>
          <a className="sheetSource" href="https://github.com/Ivan-Beneda">
            github.com/Ivan-Beneda
          </a>
        </div>
        <div className="row">
          <Share t={t} path={url} />
          <PickButton projects={projects} en={en} t={t} initial={order} />
          <button className="secondary" onClick={() => window.print()}>
            <Printer aria-hidden="true" />
            {t('Tlačiť', 'Print')} / PDF
          </button>
        </div>
        <Qr t={t} url={'https://ivan-beneda.vezen.chatgpt.site' + url} />
      </div>
      <div className="gallery">{children}</div>
      <p className="sheetNote">
        {t(
          'Portfólio vzniklo s podporou AI. Odkazy vedú k ukážkam, zdrojom a poznámkam o vývoji jednotlivých projektov.',
          'This portfolio was developed with AI assistance. Follow the links for demos, sources and development notes.',
        )}
      </p>
    </main>
  );
}
