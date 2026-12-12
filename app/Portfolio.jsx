'use client';
import { useEffect, useRef, useState } from 'react';
import {
  AppWindow,
  Menu,
  FileText,
  X,
  Globe,
  Gamepad2,
  Play,
  LayoutGrid,
  ChevronDown,
  Volume2,
  VolumeX,
  CirclePlay,
  CodeXml,
  Images,
  FolderOpen,
} from 'lucide-react';
import { collection, repo } from '../lib/projects.js';
import { translation, route, Share } from './ui.jsx';
import { decode } from '../lib/crates.ts';
import Arcade from './Arcade.jsx';
import FrameLab from './FrameLab.jsx';
import { Crates, Editor, Flux } from './Boards.jsx';
import { Pixels, Tune } from './Studio.jsx';

const GH = () => <img alt="" className="github" src="/github.svg" width="21" height="21" />;
const available = {
  ember: Arcade,
  luna: Arcade,
  crates: Crates,
  editor: Editor,
  flux: Flux,
  pixels: Pixels,
  tune: Tune,
  frame: FrameLab,
};
const categories = [LayoutGrid, Gamepad2, AppWindow, Globe];
const kinds = (t) => [t('Všetko', 'All'), t('Hry', 'Games'), t('Aplikácie', 'Apps'), t('Weby', 'Web')];
const typeName = (type, t) => [null, t('Hra', 'Game'), t('Aplikácia', 'App'), t('Web', 'Web')][type];

function Reel({ t }) {
  const box = useRef(null),
    video = useRef(null);
  function open() {
    window.dispatchEvent(new Event('play-reel'));
    box.current.showModal();
    video.current.play().catch(() => {});
  }
  return (
    <>
      <button className="secondary" onClick={open}>
        <CirclePlay />
        {t('Video · 44 s', 'Showreel · 44s')}
      </button>
      <dialog
        className="reel"
        ref={box}
        aria-labelledby="reel-heading"
        onClick={(e) => {
          if (e.target === box.current) box.current.close();
        }}
        onClose={() => {
          video.current.pause();
          video.current.currentTime = 0;
        }}
      >
        <div>
          <div className="toolbar">
            <h3 id="reel-heading">Ivan Beneda · Showreel</h3>
            <button
              type="button"
              className="square right"
              aria-label={t('Zavrieť', 'Close')}
              onClick={() => box.current.close()}
            >
              <X />
            </button>
          </div>
          <video
            playsInline
            controls
            preload="none"
            ref={video}
            src="/showreel.mp4"
            poster="/hero.webp"
            aria-label={t('Ukážky hier a nástrojov', 'Games and tools showcase')}
          />
          <details>
            <summary>{t('Obsah videa', 'Video description')}</summary>
            <p>
              {t(
                'Video s hudbou bez hovoreného slova. Po behu cez ruiny v Ember Run nasleduje tímová akadémia Numerion a zábery zo simulátora CLOCKWORK. Editor Level Kit preverí úroveň a v Crate Trail sa debna dostane do cieľa. Frame Lab porovná výkon, Loop Deck prehrá rytmus a v Luna Drift modul pristane na mesiaci.',
                'Music only, no speech. A run through the ruins in Ember Run leads into the Numerion team project and screenshots of CLOCKWORK. Level Kit validates a map, and a crate reaches its goal in Crate Trail. Frame Lab compares performance, Loop Deck plays a beat and Luna Drift ends with a safe landing.',
              )}
            </p>
          </details>
        </div>
      </dialog>
    </>
  );
}

function Ambience({ t }) {
  const [on, set] = useState(false),
    [error, tell] = useState(false);
  const player = useRef();
  useEffect(() => {
    function stop() {
      player.current?.close();
      player.current = null;
      set(false);
    }
    window.addEventListener('play-reel', stop);
    return () => window.removeEventListener('play-reel', stop);
  }, []);
  useEffect(
    () => () => {
      player.current?.close();
    },
    [],
  );
  async function toggle() {
    if (on) {
      player.current?.close();
      player.current = null;
      set(false);
      return;
    }
    try {
      const ctx = new AudioContext(),
        sr = ctx.sampleRate;
      player.current = ctx;
      await ctx.resume();
      const buf = ctx.createBuffer(1, sr * 16, sr),
        pcm = buf.getChannelData(0);
      let noise = 0,
        crackle = 0;
      for (let i = 0; i < pcm.length; i++) {
        const s = i / sr;
        const random = Math.random() * 2 - 1;
        noise = (noise + 0.023 * random) / 1.023;
        crackle = Math.random() < 0.00013 ? 0.105 : crackle * 0.996;
        const melody = [220, 329.625, 293.665, 246.94, 196, 329.625, 369.99, 293.665][Math.floor(s / 2)];
        const pad = Math.sin(2 * Math.PI * 110 * s) * 0.017 + Math.sin(2 * Math.PI * 165 * s) * 0.009;
        const note = Math.sin(2 * Math.PI * melody * s) * 0.027 * Math.sin(((s % 2) * Math.PI) / 2) ** 2;
        pcm[i] = (pad + note + noise * 0.32 + random * crackle) * Math.min(1, s * 4, (16 - s) * 4);
      }
      const node = ctx.createBufferSource();
      node.buffer = buf;
      node.loop = true;
      node.connect(ctx.destination);
      node.start();
      set(true);
    } catch {
      tell(true);
    }
  }
  const label = on
    ? t('Stlmiť táborák', 'Mute campfire')
    : t('Zapnúť zvuk táboráka', 'Play campfire ambience');
  return (
    <button aria-pressed={on} aria-label={label} title={label} className="ambience" onClick={toggle}>
      {error ? t('Zvuk nedostupný', 'Audio unavailable') : on ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
function Card({ p, t, en }) {
  const Icon = categories[p.type],
    internal = available[p.id];
  const src = '/' + p.id + '.webp';
  return (
    <a className="project" href={route(p.id, en)}>
      <div className={'cover thumb-' + p.id}>
        <img
          src={src}
          alt=""
          width="780"
          height="436"
          loading={['ember', 'numerion', 'luna'].includes(p.id) ? 'eager' : 'lazy'}
        />
        <span className="badge">
          <Icon />
          {typeName(p.type, t)}
        </span>
        <span className="launch" aria-hidden="true">
          {p.type === 1 && (internal || p.live) ? (
            <Play fill="currentColor" />
          ) : p.extra ? (
            <Images />
          ) : (
            <FolderOpen />
          )}
        </span>
      </div>
      <div className="cardCopy">
        <h3>{p.title}</h3>
        <p>{p.desc}</p>
        <div className="tech">
          {p.tech.map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
    </a>
  );
}

function Gallery({ projects, t, en }) {
  const [filter, choose] = useState(0),
    [all, expand] = useState(false);
  const list =
    filter === 3
      ? projects.filter((p) => p.type === 3 || ['frame', 'editor', 'tune', 'pixels'].includes(p.id))
      : projects.filter((p) => !filter || p.type === filter);
  return (
    <section id="projekty" className="section wrap">
      <div className="galleryHead">
        <h2>{t('Moje projekty', 'My projects')}</h2>
        <div className="filters" role="group" aria-label={t('Kategórie', 'Categories')}>
          {kinds(t).map((label, i) => {
            const Icon = categories[i];
            return (
              <button
                key={i}
                aria-pressed={i === filter}
                onClick={() => {
                  choose(i);
                  expand(false);
                }}
              >
                <Icon />
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="gallery">
        {list.slice(0, all ? list.length : 6).map((p) => (
          <Card p={p} t={t} en={en} key={p.id} />
        ))}
      </div>
      {list.length > 6 && (
        <button
          className="secondary more"
          aria-expanded={all}
          onClick={() => {
            if (all) document.getElementById('projekty').scrollIntoView();
            expand(!all);
          }}
        >
          {all
            ? t('Zobraziť menej', 'Show less')
            : t('Všetky projekty', 'All projects') + ' (' + list.length + ')'}
          <ChevronDown />
        </button>
      )}
    </section>
  );
}

function About({ t, en }) {
  const journey = [
    [
      '2019 / 20',
      t('Hardvér PC', 'PC hardware'),
      t(
        'Ročníková práca na SOŠ elektrotechnickej v Trnave.',
        'School project at the Secondary Technical School of Electrical Engineering in Trnava.',
      ),
    ],
    [
      '01 / 2026',
      'GodotQuest',
      t(
        'Dve úrovne, zber mincí a herné udalosti cez signály v GDScripte.',
        'Two levels, coin pickups and gameplay events using GDScript signals.',
      ),
    ],
    [
      '10 / 2026',
      'Nanite',
      t(
        'Porovnanie časov snímok a GPU v Unreal Engine 5.7.4.',
        'Frame and GPU time comparisons in Unreal Engine 5.7.4.',
      ),
      'frame',
    ],
    [
      '11 / 2026',
      'Numerion',
      t(
        'Tímová hra v Unity. Pravidlá sprievodcu a terénneho denníka.',
        'Team game in Unity. Tutorial and field guide rules.',
      ),
      'numerion',
    ],
    [
      '12 / 2026',
      'CLOCKWORK',
      t(
        'Zostava 0.24 rozlišuje postup montáže SATA a M.2 diskov.',
        'Build 0.24 distinguishes SATA and M.2 installation procedures.',
      ),
      'clockwork',
    ],
  ];
  return (
    <section className="about" id="o-mne">
      <div className="wrap">
        <article>
          <h2>{t('O mne', 'About me')}</h2>
          <p>
            {t(
              'Som Ivan Beneda a študujem aplikovanú informatiku na UCM v Trnave. Najviac ma baví rozhodovať, ako sa má hra zachovať v konkrétnej situácii. Kedy sa odomkne odmena? Je mapa po úprave ešte riešiteľná?',
              'I’m Ivan Beneda, an applied computer science student at UCM in Trnava, Slovakia. I’m interested in the decisions behind game mechanics. When should a reward unlock? Can a level still be solved after an edit?',
            )}
          </p>
          <p>
            {t(
              'Pracujem s Unity a C#, v Godote som skúšal GDScript. Pri vývoji webových nástrojov používam JavaScript a TypeScript. Hľadám príležitosť pracovať na hernej logike alebo nástrojoch pre dizajnérov.',
              'I work with Unity and C# and have used GDScript in Godot. I use JavaScript and TypeScript for web tools. I’m looking for opportunities to work on gameplay or tools for designers.',
            )}
          </p>
          <div className="row">
            <a
              className="secondary"
              href={en ? '/Ivan-Beneda-Portfolio-en.pdf' : '/Ivan-Beneda-Portfolio-sk.pdf'}
              target="_blank"
              rel="noreferrer"
              type="application/pdf"
            >
              <FileText />
              {t('Portfólio v PDF', 'Portfolio PDF')}
            </a>
            <a className="secondary" href="https://github.com/Ivan-Beneda">
              <GH />
              Ivan-Beneda
            </a>
          </div>
        </article>
        <div className="history">
          {journey.map(([year, name, desc, id]) => (
            <div key={year}>
              <time>{year}</time>
              <div>
                <b>{id ? <a href={route(id, en)}>{name}</a> : name}</b>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Detail({ p, t, en, map, projects }) {
  const Component = available[p.id],
    related = projects.find((x) => x.id === p.related);
  const link = p.source || (p.file ? repo + '/blob/main/' + p.file : null);
  return (
    <main className="wrap detail">
      <div className="detailHeading">
        <div>
          <div className="micro">{[typeName(p.type, t), ...p.tech].join(' · ')}</div>
          <h1>{p.title}</h1>
        </div>
        <div className="row">
          <Share t={t} />
          {link && (
            <a className="secondary" href={link} target="_blank" rel="noreferrer">
              <GH />
              {t('Zdrojový kód', 'Source code')}
            </a>
          )}
          {p.live && (
            <a className="primary" href={p.live} target="_blank" rel="noreferrer">
              <Play fill="currentColor" />
              {p.type === 1 ? t('Hrať', 'Play') : t('Otvoriť web', 'Open site')}
            </a>
          )}
        </div>
      </div>
      {Component ? (
        <Component game={p.id} t={t} en={en} map={decode(map) ? map : null} />
      ) : (
        <div className={'galleryShots case-' + p.id}>
          <img src={'/' + p.id + '.webp'} alt={p.title} />
          {p.extra && (
            <img
              src={'/' + p.extra + '.webp'}
              alt={
                p.id === 'loans'
                  ? t('Rozpracovaná ponuka', 'Unsaved listing')
                  : t('Osadenie disku', 'Drive installation')
              }
            />
          )}
        </div>
      )}
      <div className="detailText">
        <div>
          <h2>{t('O projekte', 'About the project')}</h2>
          <div className="micro">
            {p.year ? p.year + ' · ' : ''}
            {p.role ||
              t('Webový prototyp s podporou AI · 12/2026', 'AI-assisted web prototype · 12/2026')}
          </div>
        </div>
        <div>
          <p>{p.detail}</p>
          {p.type === 1 && Component && (
            <p className="disclosure">
              {t(
                'Server overí priebeh hry a uloží iba najvyššie skóre pre úroveň, bez mena alebo účtu. Osobný rekord ostáva v prehliadači.',
                'The server replays the run and stores only the best score per level without a name or account. Personal records stay in your browser.',
              )}
            </p>
          )}
          <div className="row">
            {related && (
              <a className="primary" href={route(related.id, en)}>
                {related.title}
              </a>
            )}
            <a className="secondary" href={(en ? '/?lang=en' : '/') + '#projekty'}>
              <LayoutGrid />
              {t('Všetky projekty', 'All projects')}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
export default function Portfolio({ id, en, map }) {
  const [ready, setReady] = useState(false),
    [menu, toggle] = useState(false),
    [active, mark] = useState(id ? 'projekty' : 'uvod');
  const t = translation(en),
    projects = collection(t),
    p = projects.find((x) => x.id === id);
  const home = en ? '/?lang=en' : '/';
  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'sk';
    setReady(true);
    if (p) return;
    const listen = () => {
      let anchor = 'uvod';
      for (const token of ['projekty', 'o-mne'])
        if (document.getElementById(token)?.getBoundingClientRect().top <= window.innerHeight * 0.36)
          anchor = token;
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) anchor = 'o-mne';
      mark(anchor);
    };
    listen();
    window.addEventListener('scroll', listen, { passive: true });
    return () => window.removeEventListener('scroll', listen);
  }, [en, id]);
  return (
    <div lang={en ? 'en' : 'sk'} data-ready={ready ? 'yes' : 'no'}>
      <header id="uvod">
        <div className="wrap headerRow">
          <a className="logo" href={home}>
            <img width="38" height="32" src="/favicon.svg" alt="" />
            Ivan Beneda
          </a>
          <nav className={menu ? 'open' : ''}>
            {[
              ['uvod', t('Úvod', 'Home')],
              ['projekty', t('Projekty', 'Projects')],
              ['o-mne', t('O mne', 'About')],
            ].map(([key, title]) => (
              <a
                data-active={active === key}
                key={key}
                href={(p ? home : '') + '#' + key}
                onClick={() => toggle(false)}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="row topTools">
            <a
              className="lang"
              href={p ? route(p.id, !en, decode(map) ? map : null) : en ? '/' : '/?lang=en'}
              title={en ? 'Slovenčina' : 'English'}
            >
              <Globe />
              {en ? 'SK' : 'EN'}
            </a>
            <a className="secondary headGit" href="https://github.com/Ivan-Beneda" aria-label="GitHub">
              <GH />
              <span>GitHub</span>
            </a>
            <button
              className="menu square"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {p ? (
        <Detail p={p} t={t} en={en} map={map} projects={projects} />
      ) : (
        <main>
          <section className="hero">
            <img
              fetchPriority="high"
              src="/hero.webp"
              alt=""
              className="scenery"
              width="1941"
              height="810"
            />
            <div className="heroShade" />
            <div className="stars" aria-hidden="true">
              {[47, 53, 60, 67, 81, 92].map((x, i) => (
                <i
                  key={x}
                  style={{
                    left: x + '%',
                    top: [18, 7, 23, 10, 26, 17][i] + '%',
                    animationDelay: i * 0.6 + 's',
                  }}
                />
              ))}
            </div>
            <div className="wrap heroContent">
              <div className="intro">
                <div className="role">
                  <CodeXml /> Game &amp; Web Developer
                </div>
                <h1>
                  Ivan Beneda<span>.</span>
                </h1>
                <p>
                  {t(
                    'Tvorím hry, weby a aplikácie. Baví ma herná logika, 3D grafika a vývoj nástrojov pre tvorcov hier.',
                    'I build games, websites and apps. I love gameplay programming, 3D graphics and tools for game creators.',
                  )}
                </p>
                <div className="row">
                  <a className="primary" href="#projekty">
                    <Gamepad2 />
                    {t('Pozrieť projekty', 'View projects')}
                  </a>
                  <Reel t={t} />
                </div>
              </div>
              <Ambience t={t} />
            </div>
          </section>
          <Gallery projects={projects} en={en} t={t} />
          <About t={t} en={en} />
        </main>
      )}
      <footer>
        <div className="wrap">
          <span>© 2026 Ivan Beneda</span>
          <a href={repo}>
            <GH />
            {t('Kód portfólia', 'Portfolio source')}
          </a>
        </div>
      </footer>
    </div>
  );
}
