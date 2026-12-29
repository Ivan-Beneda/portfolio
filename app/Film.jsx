'use client';
import { useState, useRef, useEffect, useImperativeHandle } from 'react';
import { archiveUrl, originals } from '../lib/films.js';
import { smallEdition } from '../lib/editions.js';
import { CirclePlay, RotateCcw } from 'lucide-react';

// Static hosting here returns HTTP 200 even for a byte-range request. A native
// player can play that stream but has a zero-length seekable range in Edge.
// Load on explicit play, share the request between jumps and release on close.
async function prepare(source, node, task, progress, master) {
  const signal = task.controller.signal;
  const response = await fetch(
    source,
    master
      ? {
          signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          integrity: master[2],
        }
      : { signal },
  );
  if (!response.ok) throw Error('film');
  const bytes = Number(response.headers.get('content-length'));
  let blob;
  if (bytes && response.body?.getReader && !response.headers.get('content-encoding')) {
    const reader = response.body.getReader();
    const parts = [];
    let seen = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (signal.aborted) return;
      seen += value.byteLength;
      parts.push(value);
      progress(Math.min(100, Math.floor((seen * 100) / bytes)));
    }
    if (seen !== bytes) throw Error('truncated film');
    blob = new Blob(parts, { type: 'video/mp4' });
  } else {
    blob = await response.blob();
  }
  if (signal.aborted) return;
  if (!blob.size || (master && blob.size !== master[1])) throw Error('invalid film');
  if (master && blob.type !== 'video/mp4') blob = blob.slice(0, blob.size, 'video/mp4');
  task.url = URL.createObjectURL(blob);
  await new Promise((resolve, reject) => {
    const finish = (event) => {
      clearTimeout(timer);
      node.removeEventListener('loadedmetadata', finish);
      node.removeEventListener('error', finish);
      signal.removeEventListener('abort', finish);
      if (event?.type === 'loadedmetadata' || signal.aborted) resolve();
      else reject(Error('media'));
    };
    const timer = setTimeout(finish, 20000);
    node.addEventListener('loadedmetadata', finish);
    node.addEventListener('error', finish);
    signal.addEventListener('abort', finish);
    node.src = task.url;
    node.load();
  });
}

export function Film({ src, label, poster, t, controller, children, master, original }) {
  const video = useRef(null);
  const current = useRef(null);
  const sequence = useRef(0);
  const [enhanced, enhance] = useState(false);
  const [state, update] = useState('idle');
  const [percent, progress] = useState(0);
  const [isFull, selectFull] = useState(false);
  const [failed, fallback] = useState(false);
  const ready = state === 'ready';
  const compact = smallEdition(src);
  const remoteFile = master || compact?.file;

  function discard() {
    sequence.current++;
    const task = current.current;
    current.current = null;
    if (!task) return;
    task.controller.abort();
    task.node.pause();
    if (task.url) {
      if (remoteFile) task.node.removeAttribute('src');
      else task.node.src = src;
      URL.revokeObjectURL(task.url);
    }
  }

  function close() {
    discard();
    update('idle');
    selectFull(false);
    fallback(false);
    progress(0);
  }

  useEffect(() => {
    enhance(true);
    const node = video.current;
    const container = node.closest('details.nativeClip');
    const stage = node.closest('main');
    // Suspend playback at its current position. Cancel a pending download so
    // the player cannot start or take focus after the gallery has opened.
    const suspend = () => {
      if (current.current?.loaded) {
        sequence.current++;
        node.pause();
      } else close();
    };
    const onFold = () => {
      if (!container.open) suspend();
    };
    stage?.addEventListener('gallery-open', suspend);
    container?.addEventListener('toggle', onFold);
    return () => {
      stage?.removeEventListener('gallery-open', suspend);
      container?.removeEventListener('toggle', onFold);
      discard();
    };
  }, [src]);

  // Share one timeline across editions. A blocked or slow CDN must never
  // prevent trying the smaller copy. Explicit cancellation wins over retries.
  async function loadEdition(node, task, full) {
    if (full && original) {
      const abort = new AbortController();
      const relay = () => abort.abort();
      task.controller.signal.addEventListener('abort', relay, { once: true });
      const deadline = setTimeout(relay, 25000);
      const remote = { controller: abort };
      try {
        await prepare(archiveUrl(original, full[0]), node, remote, progress, full);
        if (abort.signal.aborted) throw Error('interrupted');
        task.url = remote.url;
        return;
      } catch {
        if (remote.url) URL.revokeObjectURL(remote.url);
        if (task.controller.signal.aborted) return;
        selectFull(false);
        progress(0);
        fallback(true);
      } finally {
        clearTimeout(deadline);
        task.controller.signal.removeEventListener('abort', relay);
      }
    }
    await prepare(compact?.url || src, node, task, progress, remoteFile);
  }

  function switchEdition() {
    const node = video.current;
    const time = node.ended
      ? 0
      : current.current?.loaded
        ? node.currentTime
        : current.current?.start || 0;
    discard();
    selectFull(!isFull);
    fallback(false);
    play(time, !isFull);
  }

  async function play(time = 0, full = isFull) {
    const node = video.current;
    const token = ++sequence.current;
    if (!current.current) {
      update('loading');
      progress(0);
      const task = { controller: new AbortController(), node, start: time };
      current.current = task;
      task.promise = loadEdition(node, task, full && originals[original]);
    }
    try {
      const task = current.current;
      await task.promise;
      if (token !== sequence.current) return;
      task.loaded = true;
      update('ready');
      node.controls = true;
      node.currentTime = time;
      node.focus({ preventScroll: true });
      await node.play();
    } catch (error) {
      if (
        token !== sequence.current ||
        error.name === 'AbortError' ||
        error.name === 'NotAllowedError'
      )
        return;
      discard();
      update('error');
    }
  }
  useImperativeHandle(controller, () => ({ play, close }));

  return (
    <>
      <div className="filmFrame">
        <video
          ref={video}
          controls={!enhanced || ready}
          playsInline
          preload="none"
          src={remoteFile ? undefined : src}
          poster={poster}
          aria-label={label}
        >
          {children}
        </video>
        {enhanced && !ready && (
          <button
            type="button"
            className="filmStart"
            aria-busy={state === 'loading'}
            aria-disabled={state === 'loading'}
            onClick={() => {
              if (state !== 'loading') play();
            }}
          >
            <span>
              {state === 'loading' ? (
                <>
                  {t('Načítavam', 'Loading')} <b>{percent}%</b>
                </>
              ) : state === 'error' ? (
                <>
                  <RotateCcw aria-hidden="true" />
                  {t('Skúsiť znova', 'Try again')}
                </>
              ) : (
                <>
                  <CirclePlay aria-hidden="true" />
                  {/^\/(?:protisvit(?:-en)?|sachta)\.mp4$/.test(src) ? (
                    <strong className="flashNotice">
                      {t('Prehrať záznam', 'Play recording')}
                      <small>
                        {src === '/sachta.mp4'
                          ? t(
                              'Krátke záblesky a výstražné zvuky',
                              'Brief flashes and warning sounds',
                            )
                          : t('Obsahuje jasné záblesky', 'Contains bright flashes')}
                      </small>
                    </strong>
                  ) : (
                    t('Prehrať záznam', 'Play recording')
                  )}
                  {remoteFile && (
                    <small>
                      GitHub ·{' '}
                      {t(
                        (remoteFile[1] / 1e6).toFixed(1).replace('.', ','),
                        (remoteFile[1] / 1e6).toFixed(1),
                      )}{' '}
                      MB
                    </small>
                  )}
                </>
              )}
            </span>
          </button>
        )}
      </div>
      {original && (
        <div className="filmEditions">
          <span role="status">
            {failed
              ? t(
                  'Originál je nedostupný. Používam úspornú verziu.',
                  'Original unavailable. Using the data saver version.',
                )
              : isFull
                ? t('Pôvodné rozlíšenie', 'Original resolution')
                : t('Úsporná verzia', 'Data saver')}
          </span>
          <button type="button" className="filmQuality" onClick={switchEdition}>
            <CirclePlay aria-hidden="true" />
            {isFull
              ? t('Prehrať úspornú verziu', 'Play smaller version')
              : t('Prehrať originál', 'Play original') +
                ' · GitHub · ' +
                t(
                  (originals[original][1] / 1e6).toFixed(1).replace('.', ','),
                  (originals[original][1] / 1e6).toFixed(1),
                ) +
                ' MB'}
          </button>
        </div>
      )}
    </>
  );
}
