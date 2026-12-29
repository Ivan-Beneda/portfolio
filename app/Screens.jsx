'use client';
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Images, ZoomIn, ZoomOut, X } from 'lucide-react';
import { screenshots, screenshotUrl, thumbnailUrl } from '../lib/screens.js';

export function GalleryButton({ id, viewer, t }) {
  if (!screenshots[id]?.length) return null;
  return (
    <button
      className="subtle proofJump"
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => viewer.current.open(0, e.currentTarget)}
    >
      <Images aria-hidden="true" />
      {t('Galéria', 'Gallery')}
    </button>
  );
}

export function Screens({ p, t, viewer }) {
  const frames = screenshots[p.id];
  if (!frames?.length) return null;
  return (
    <div className="proofFrames">
      <div className="proofSample">
        {frames.slice(0, 3).map(([name, sk, en], i) => (
          <button
            key={name}
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => viewer.current.open(i, e.currentTarget)}
          >
            <img
              src={thumbnailUrl(p.id, name, t(false, true))}
              alt={t(sk, en)}
              loading="lazy"
              decoding="async"
              width="300"
              height="180"
            />
          </button>
        ))}
      </div>
      <button
        className="proofLaunch"
        type="button"
        aria-haspopup="dialog"
        onClick={(e) => viewer.current.open(0, e.currentTarget)}
      >
        <Images aria-hidden="true" />
        {t('Pozrieť galériu', 'View gallery')}
        <span className="proofCount">{String(frames.length).padStart(2, '0')}</span>
      </button>
      <Viewer frames={frames} p={p} t={t} viewer={viewer} />
    </div>
  );
}

const middle = { x: 0.5, y: 0.5 };
const MAX = 8;
function Viewer({ p, frames, viewer, t }) {
  const dialog = useRef(null),
    close = useRef(null),
    opener = useRef(null);
  const surface = useRef(null),
    picture = useRef(null),
    anchor = useRef(middle);
  const swipe = useRef(null),
    drag = useRef(null),
    moved = useRef(false);
  const [index, show] = useState(null),
    [scale, zoom] = useState(1);
  const [ratio, measure] = useState(0),
    [attempt, retry] = useState(0);
  const sync = useRef(null);
  const count = frames.length;
  const frame = index === null ? null : frames[index];
  const caption = frame ? t(frame[1], frame[2]) : '';
  const fit = t('Zobraziť celú snímku', 'Fit image');
  const enlarge = t('Zväčšiť', 'Zoom in');
  const shrink = t('Zmenšiť', 'Zoom out');
  const hint =
    scale === 1
      ? t('Šípky menia snímku. Z ju zväčší.', 'Arrow keys change images. Z zooms in.')
      : t(
          'Shift a šípky posúvajú obraz. Z vráti celú snímku.',
          'Shift and arrows pan. Z fits the image.',
        );
  function select(i) {
    const next = i === null ? null : (i + count) % count;
    if (next !== index) {
      measure(0);
      retry(0);
    }
    anchor.current = middle;
    drag.current = swipe.current = null;
    zoom(1);
    if (next !== null) sync.current?.(next);
    show(next);
  }
  useImperativeHandle(viewer, () => ({
    open(first, trigger, onSlide) {
      sync.current = onSlide;
      opener.current = trigger;
      trigger.closest('main')?.dispatchEvent(new Event('gallery-open'));
      select(first);
      dialog.current.showModal();
      close.current.focus({ preventScroll: true });
    },
  }));
  function centre() {
    const area = surface.current;
    return {
      x: (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth,
      y: (area.scrollTop + area.clientHeight / 2) / area.scrollHeight,
    };
  }
  // Zoom is relative to the fitted picture, even on a large monitor. Keep the
  // selected point in view across scrollbar changes and phone rotation.
  useLayoutEffect(() => {
    const area = surface.current;
    if (index === null || ratio <= 0) return;
    const position = () => {
      area.scrollLeft = area.scrollWidth * anchor.current.x - area.clientWidth / 2;
      area.scrollTop = area.scrollHeight * anchor.current.y - area.clientHeight / 2;
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(area, { box: 'border-box' });
    return () => observer.disconnect();
  }, [index, scale, ratio]);
  // A fling inside a zoomed photo can consume the next native button click.
  // Handle a stationary finger release only on the gallery controls. Leave
  // scrolling, mouse clicks, keyboard activation and the image to their owners.
  useLayoutEffect(() => {
    const panel = dialog.current;
    let press = null;
    const cancel = () => {
      press = null;
    };
    const start = (e) => {
      const button = e.target.closest('.proofTop button, .proofButtons button, .proofRail button');
      const point = e.touches[0];
      press =
        button && e.touches.length === 1
          ? { button, finger: point.identifier, x: point.clientX, y: point.clientY }
          : null;
    };
    const matches = (point) =>
      press &&
      point &&
      press.finger === point.identifier &&
      Math.hypot(point.clientX - press.x, point.clientY - press.y) < 9;
    const move = (e) => {
      if (e.touches.length !== 1 || !matches(e.touches[0])) cancel();
    };
    const end = (e) => {
      const point = e.changedTouches[0];
      const button = matches(point) && press.button;
      cancel();
      if (!button || e.touches.length || e.changedTouches.length !== 1 || !e.cancelable) return;
      if (!button.contains(document.elementFromPoint(point.clientX, point.clientY))) return;
      e.preventDefault();
      button.focus({ preventScroll: true });
      button.click();
    };
    panel.addEventListener('touchstart', start, { passive: true });
    panel.addEventListener('touchmove', move, { passive: true });
    panel.addEventListener('touchcancel', cancel, { passive: true });
    panel.addEventListener('touchend', end, { passive: false });
    return () => {
      panel.removeEventListener('touchstart', start);
      panel.removeEventListener('touchmove', move);
      panel.removeEventListener('touchcancel', cancel);
      panel.removeEventListener('touchend', end);
    };
  }, []);
  function resize(value, point) {
    // A thumbnail can load after the next key press. Keep the requested
    // magnification and centre on the new image once its ratio is known.
    if (ratio < 0) return;
    anchor.current = ratio ? (point ?? centre()) : middle;
    zoom(Math.max(1, Math.min(MAX, value)));
  }
  function toggle(e) {
    if (scale !== 1) return resize(1);
    if (!e || e.detail === 0) return resize(2, middle);
    const box = picture.current.getBoundingClientRect();
    resize(2, { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
  }
  function key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const arrows = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (scale > 1 && e.shiftKey && Object.hasOwn(arrows, e.key)) {
      const [x, y] = arrows[e.key],
        area = surface.current;
      area.scrollBy(x * area.clientWidth * 0.35, y * area.clientHeight * 0.35);
    } else if (e.key === '+' || e.key === '=') resize(scale + 1);
    else if (e.shiftKey) return;
    else if (e.key === 'ArrowRight') select(index + 1);
    else if (e.key === 'ArrowLeft') select(index - 1);
    else if (e.key === 'Home') select(0);
    else if (e.key === 'End') select(count - 1);
    else if (e.key === '-') resize(scale - 1);
    else if (e.key === '0') resize(1);
    else if (e.key.toLowerCase() === 'z') toggle();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  function swipeEnd(e) {
    const from = swipe.current;
    swipe.current = null;
    if (!from || e.touches.length || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - from.x,
      dy = e.changedTouches[0].clientY - from.y;
    // On a fast tap following a swipe Chromium may suppress the synthetic click.
    if (e.target === picture.current && Math.hypot(dx, dy) < 9 && ratio > 0) {
      moved.current = true;
      toggle(e.changedTouches[0]);
    } else if (scale === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      moved.current = true;
      select(index + (dx < 0 ? 1 : -1));
    }
  }
  function startDrag(e) {
    moved.current = false;
    if (scale === 1 || e.pointerType !== 'mouse' || e.button !== 0) return;
    const area = surface.current;
    drag.current = { x: e.clientX, y: e.clientY, left: area.scrollLeft, top: area.scrollTop };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pan(e) {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!moved.current && Math.hypot(dx, dy) < 4) return;
    moved.current = true;
    surface.current.scrollTo(start.left - dx, start.top - dy);
  }
  return (
    <dialog
      ref={dialog}
      className="proofViewer"
      aria-label={t('Snímky obrazovky', 'Screenshots') + ' · ' + p.title}
      onClose={() => {
        if (dialog.current?.open) return;
        sync.current = null;
        select(null);
        opener.current?.focus({ preventScroll: true });
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current.close();
      }}
      onKeyDown={key}
    >
      <div className="proofShell">
        <div className="proofTop">
          <h3 title={p.title}>{p.title}</h3>
          <span className="proofHint">{hint}</span>
          <div className="proofZoom">
            <button
              type="button"
              aria-label={shrink}
              title={shrink + ' (−)'}
              aria-keyshortcuts="-"
              aria-disabled={scale === 1}
              onClick={() => resize(scale - 1)}
            >
              <ZoomOut />
            </button>
            <button
              className="proofScale"
              type="button"
              aria-label={scale + '× · ' + (scale === 1 ? enlarge : fit)}
              title={(scale === 1 ? enlarge : fit) + ' (Z)'}
              aria-keyshortcuts="Z 0"
              aria-disabled={ratio < 0}
              onClick={() => toggle()}
            >
              {scale}×
            </button>
            <button
              type="button"
              aria-label={enlarge}
              title={enlarge + ' (+)'}
              aria-keyshortcuts="Plus"
              aria-disabled={ratio < 0 || scale === MAX}
              onClick={() => resize(scale + 1)}
            >
              <ZoomIn />
            </button>
          </div>
          <button
            ref={close}
            className="proofClose"
            type="button"
            aria-label={t('Zavrieť galériu', 'Close gallery')}
            aria-keyshortcuts="Escape"
            title={t('Zavrieť', 'Close') + ' (Esc)'}
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <div
          ref={surface}
          className={'proofSurface' + (scale > 1 && ratio > 0 ? ' actual' : '')}
          role="region"
          aria-label={t('Snímka', 'Screenshot')}
          aria-busy={!!frame && ratio === 0}
          onScroll={() => {
            if (scale > 1 && ratio > 0) anchor.current = centre();
          }}
          onTouchStart={(e) => {
            const a = e.touches[0];
            swipe.current = e.touches.length === 1 ? { x: a.clientX, y: a.clientY } : null;
          }}
          onTouchCancel={() => {
            swipe.current = null;
          }}
          onTouchEnd={swipeEnd}
        >
          {frame && ratio === 0 && (
            <div className="proofLoading">
              <img src={thumbnailUrl(p.id, frame[0], t(false, true))} alt="" draggable="false" />
              <span>{t('Načítavam snímku…', 'Loading image…')}</span>
            </div>
          )}
          {frame && ratio < 0 && (
            <div className="proofError" role="alert">
              <img src={thumbnailUrl(p.id, frame[0], t(false, true))} alt="" draggable="false" />
              <span>{t('Celú snímku sa nepodarilo načítať.', 'Could not load the full image.')}</span>
              <button
                type="button"
                onClick={() => {
                  close.current.focus();
                  measure(0);
                  retry((n) => n + 1);
                }}
              >
                {t('Skúsiť znova', 'Try again')}
              </button>
            </div>
          )}
          {frame && ratio >= 0 && (
            <button
              ref={picture}
              type="button"
              className="proofImage"
              aria-disabled={ratio === 0}
              aria-label={scale === 1 ? enlarge : fit}
              title={scale === 1 ? enlarge : fit}
              style={{
                '--ratio': ratio || 1,
                '--scale': ratio ? scale : 1,
                opacity: ratio ? 1 : 0,
              }}
              onPointerDown={startDrag}
              onPointerMove={pan}
              onLostPointerCapture={() => {
                drag.current = null;
              }}
              onClick={(e) => {
                if (ratio && (!e.detail || !moved.current)) toggle(e);
              }}
            >
              <img
                key={frame[0] + ':' + attempt}
                src={screenshotUrl(p.id, frame[0], t(false, true))}
                alt={caption}
                draggable="false"
                onLoad={(e) =>
                  measure(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)
                }
                onError={() => {
                  if (picture.current === document.activeElement)
                    close.current.focus({ preventScroll: true });
                  zoom(1);
                  measure(-1);
                }}
              />
            </button>
          )}
        </div>
        <div className="proofFoot">
          <div className="proofButtons">
            <button
              type="button"
              aria-keyshortcuts="ArrowLeft"
              aria-label={t('Predchádzajúca snímka', 'Previous image')}
              onClick={() => select(index - 1)}
            >
              <ArrowLeft />
            </button>
            <span aria-hidden="true">
              {(index ?? 0) + 1} / {count}
            </span>
            <button
              type="button"
              aria-keyshortcuts="ArrowRight"
              aria-label={t('Nasledujúca snímka', 'Next image')}
              onClick={() => select(index + 1)}
            >
              <ArrowRight />
            </button>
          </div>
          <p aria-live="polite" aria-atomic="true">
            {frame && (
              <>
                <span className="visuallyHidden">
                  {index + 1} / {count}.{' '}
                </span>
                {caption}
              </>
            )}
          </p>
          {frame && (
            <div
              className="proofRail"
              role="group"
              aria-label={t('Vybrať snímku', 'Choose an image')}
            >
              {frames.map(([name, sk, en], pos) => (
                <button
                  key={name}
                  type="button"
                  aria-current={pos === index ? 'true' : undefined}
                  title={t(sk, en)}
                  aria-label={pos + 1 + ' / ' + count + ' · ' + t(sk, en)}
                  onClick={() => select(pos)}
                >
                  <img
                    src={thumbnailUrl(p.id, name, t(false, true))}
                    width="74"
                    height="44"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
