// The unenhanced page uses direct project links and native controls.
(() => {
  const film = document.querySelector('video');
  const launch = document.querySelector('.launch');
  const now = document.querySelector('.now');
  const status = document.querySelector('.status');
  const en = document.documentElement.lang === 'en';
  const t = (sk, english) => (en ? english : sk);
  const local = location.protocol === 'file:';
  const original = film.src;
  const ways = [...document.querySelectorAll('a.chapter')].map((a) => ({
    href: a.href,
    name: a.dataset.name,
    description: a.dataset.description,
    start: Number(a.dataset.time),
    link: a,
  }));
  const destination = now.querySelector('a');
  let active = -1,
    attempt = 0,
    preparing = false,
    stored = '',
    download;
  const retry = t(
    'Video sa nepodarilo načítať. Skús to znova alebo si ho stiahni.',
    'Could not load the film. Retry or download it.',
  );
  function select(index) {
    if (index === active) return;
    active = index;
    ways.forEach((v, i) => {
      if (i === index) v.button.setAttribute('aria-current', 'true');
      else v.button.removeAttribute('aria-current');
    });
    now.querySelector('h2').textContent = ways[index].name;
    now.querySelector('p').textContent = ways[index].description;
    destination.href = ways[index].href;
    destination.setAttribute(
      'aria-label',
      destination.textContent.trim() + ' · ' + ways[index].name,
    );
  }
  function follow() {
    if (!preparing)
      select(
        Math.max(
          0,
          ways.findLastIndex((w) => w.start <= film.currentTime + 0.01),
        ),
      );
  }
  const badge = launch.querySelector('span');
  const label = badge.textContent;
  async function loadFilm() {
    // This host sends the complete file even when a byte range was requested.
    // Use one seekable URL for both the chapter buttons and the native scrubber.
    const compact = matchMedia('(max-width: 700px)').matches || navigator.connection?.saveData;
    const url = compact ? new URL('compact.mp4', original).href : original;
    const response = await fetch(url);
    if (!response.ok) throw Error('download');
    const total = Number(response.headers.get('content-length'));
    if (!total || !response.body?.getReader) return response.blob();
    const reader = response.body.getReader();
    const parts = [];
    let loaded = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      loaded += value.byteLength;
      const progress = Math.min(100, Math.floor((100 * loaded) / total)) + '%';
      if (badge.textContent !== progress) badge.textContent = progress;
    }
    if (!loaded || loaded !== total) throw Error('interrupted');
    return new Blob(parts, { type: 'video/mp4' });
  }
  function metadata() {
    if (film.readyState >= 1) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const done = (event) => {
        clearTimeout(deadline);
        film.removeEventListener('loadedmetadata', done);
        film.removeEventListener('error', done);
        if (event?.type === 'loadedmetadata') resolve();
        else reject(Error('media'));
      };
      const deadline = setTimeout(done, 30000);
      film.addEventListener('loadedmetadata', done);
      film.addEventListener('error', done);
      if (!film.networkState || film.networkState === film.NETWORK_IDLE) film.load();
    });
  }
  async function begin(index) {
    const sequence = ++attempt;
    const time = ways[index].start;
    const initial = !launch.hidden;
    preparing = true;
    select(index);
    film.pause();
    status.textContent = '';
    if (!initial || time > 0) {
      const bounds = film.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) film.scrollIntoView({ block: 'center' });
    }
    try {
      if (!stored && !local) {
        status.textContent = t('Načítavam video…', 'Loading film…');
        if (!download) {
          badge.textContent = '0%';
          download = loadFilm().catch((e) => {
            badge.textContent = label;
            download = null;
            throw e;
          });
        }
        const data = await download;
        if (sequence !== attempt) return;
        stored = URL.createObjectURL(data);
        film.src = stored;
        download = null;
      }
      launch.hidden = true;
      film.closest('.stage').classList.remove('waiting');
      film.controls = true;
      if (time > 0) await metadata();
      if (sequence !== attempt) return;
      if (!initial || time > 0) film.currentTime = time;
      preparing = false;
      status.textContent = '';
      film.focus({ preventScroll: true });
      await film.play();
    } catch (e) {
      if (sequence !== attempt) return;
      if (e.name === 'NotAllowedError')
        status.textContent = t('Stlač prehrávanie vo videu.', 'Press play in the video.');
      else if (e.name !== 'AbortError') status.textContent = retry;
    } finally {
      if (sequence === attempt) preparing = false;
    }
  }

  if (!Array.prototype.findLastIndex || !film.canPlayType('video/mp4')) return;
  ways.forEach(({ link }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = link.className;
    while (link.firstChild) button.appendChild(link.firstChild);
    button.addEventListener('click', () => begin(index));
    link.replaceWith(button);
    ways[index].button = button;
  });
  select(0);
  film.addEventListener('timeupdate', follow);
  film.addEventListener('seeked', follow);
  film.addEventListener('playing', () => {
    status.textContent = '';
  });
  film.addEventListener('error', () => {
    status.textContent = retry;
  });
  film.addEventListener('ended', () => select(ways.length - 1));
  launch.addEventListener('click', () => begin(0));
  film.addEventListener('click', (event) => {
    if (!launch.hidden) {
      event.preventDefault();
      begin(0);
    }
  });
  film.controls = false;
  film.closest('.stage').classList.add('waiting');
  launch.hidden = false;
  now.hidden = false;
  if (!local) {
    const lang = document.querySelector('.lang');
    lang.href = lang.href.replace(/index[.]html$/, '');
  }
  window.addEventListener('pagehide', (event) => {
    film.pause();
    if (!event.persisted && stored) URL.revokeObjectURL(stored);
  });
})();
