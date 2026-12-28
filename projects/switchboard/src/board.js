import * as T from 'three';
import { machine, serviceFinish, Loom } from './assembly.js';
import { draw, laminate, pad, sticker, contactShadow } from './print.js';

const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = T.MathUtils.clamp;
const rad = Math.PI / 180;
const role = {
  gpu: 'gpu',
  gpuPlug: 'gpu',
  gfx0: 'gpu',
  gfx1: 'gpu',
  stick0: 'ram',
  stick1: 'ram',
  eps: 'eps',
  cooler: 'cooler',
  fanPlug: 'cooler',
  cpuRotor: 'cooler',
  air: 'air',
  airRotor: 'air',
  m2: 'm2',
  sata: 'sata',
  sataPower: 'sata',
  sataPort: 'sata',
  sataData: 'sata',
};
const idle = {
  eps: true,
  ram: 'pair',
  gpu: true,
  m2: 'A',
  sata: 2,
  power: true,
  fan: 'cpu',
  air: 'out',
};
function softbox() {
  const env = draw(512, 256, 1, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    for (const [t, col] of [
      [0, '#fff6db'],
      [0.3, '#999c99'],
      [0.49, '#5d7983'],
      [0.56, '#243534'],
      [1, '#344042'],
    ])
      g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#fffded';
    c.fillRect(29, 34, 168, 41);
    c.fillRect(344, 68, 124, 39);
    c.fillStyle = '#f0d7b6';
    c.fillRect(215, 20, 104, 26);
    c.fillStyle = '#07151e';
    c.fillRect(231, 85, 24, 71);
  });
  env.mapping = T.EquirectangularReflectionMapping;
  return env;
}
function sheet(parent, map, x, y, z, w, h, material = {}, angle = 0) {
  const m = material.transparent
    ? new T.MeshBasicMaterial({ depthWrite: false, ...material, map })
    : new T.MeshStandardMaterial({ roughness: 0.61, ...material, map });
  const obj = new T.Mesh(new T.PlaneGeometry(w, h), m);
  obj.receiveShadow = !material.transparent;
  obj.rotation.z = angle * rad;
  obj.position.set(x, y, z);
  obj.name = parent.name;
  parent.add(obj);
  return obj;
}
function placard(o, texture, x, y, z, w, h, options, angle) {
  const [dx, dy, dz] = o.userData.base.toArray();
  return sheet(o, texture, x - dx, y - dy, z - dz, w, h, options, angle);
}
function decorate(scene, o) {
  const floor = sheet(scene, pad(), 48, 0, -13.1, 620, 520);
  const grid = draw(200, 200, 2, (c) => {
    c.fillStyle = '#283b40';
    c.fillRect(0, 0, 200, 200);
    c.fillStyle = '#68818242';
    for (let i = 0; i < 200; i += 10) {
      c.fillRect(i, 0, 0.4, 200);
      c.fillRect(0, i, 200, 0.4);
    }
  });
  grid.wrapS = grid.wrapT = T.RepeatWrapping;
  grid.repeat.set(10, 10);
  const stock = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.MeshStandardMaterial({ map: grid }));
  stock.position.set(48, 0, -13.6);
  stock.receiveShadow = true;
  stock.position.z = -13.6;
  scene.add(stock);
  const shadow = contactShadow(0.36),
    shadowDark = contactShadow(0.68, 0.77);
  function shade(x, y, z, w, h, opacity = 0.87, hard = false) {
    return sheet(scene, hard ? shadowDark : shadow, x, y, z, w, h, { transparent: true, opacity });
  }
  shade(1, 1, -13, 380, 374, 0.89, true);
  shade(180, -53, -13, 106, 144, 0.89, true);
  shade(179, 62, -13, 130, 133, 0.87, true);
  shade(-9, -42, 1.05, 272, 66, 0.78);
  shade(-16, 54, 1.055, 127, 124, 0.81, true);
  shade(68, 45, 1.06, 54, 187, 0.79);
  shade(-91, 53, 1.06, 81, 184, 0.85);
  shade(67, -57, 1.06, 96, 81, 0.72);
  placard(o.board, laminate(), 0, 0, 0.898, 243, 243, { metalness: 0.18, roughness: 0.52 });
  placard(o.board, sticker('cpu'), -16, 54, 9.43, 31, 28, { metalness: 0.38 });
  placard(o.sata, sticker('sata'), 178, -51, -1.84, 57, 78);
  placard(o.gpu, sticker('gpu'), -1, -44, 87.64, 77, 14, { metalness: 0.21 });
  const M = placard(o.m2, sticker('m2s'), -31, -7.5, 8.15, 59, 16);
  const labels = { sata: M.material.map, nvme: sticker('m2n') };
  // Loose tools are all original shapes. Keep them outside the ray target list.
  const steel = new T.MeshStandardMaterial({ color: 0xbfc6bf, roughness: 0.23, metalness: 0.81 });
  const handle = new T.MeshStandardMaterial({ color: 0xab3d1a, roughness: 0.5 });
  const grip = new T.MeshStandardMaterial({ color: 0x22262b, roughness: 0.56 });
  const driver = new T.Group();
  scene.add(driver);
  driver.position.set(-159, -36, -4.7);
  driver.rotation.z = -0.14;
  function tube(parent, mat, r0, r1, h, at) {
    const t = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 18), mat);
    t.position.y = at;
    t.castShadow = t.receiveShadow = true;
    parent.add(t);
    return t;
  }
  tube(driver, steel, 2.4, 2.4, 84, 29);
  tube(driver, steel, 0.95, 2.4, 8, 75);
  tube(driver, grip, 6, 6, 8, -14);
  tube(driver, handle, 8.56, 6, 59, -47);
  tube(driver, grip, 7.4, 5.6, 8, -80);
  for (let i = 0; i < 15; i++) tube(driver, grip, 7.91 - i * 0.06, 7.91 - i * 0.06, 1.5, -25 - 2.6 * i);
  for (let i = 0; i < 4; i++) {
    const loose = new T.Group();
    scene.add(loose);
    loose.position.set(-157 + i * 6, 71 + Math.sin(i * 12) * 9, -10.75);
    loose.rotation.z = i * 16 * 0.78;
    tube(loose, steel, 1.23, 1.3, 6, 2);
    tube(loose, steel, 2.8, 2.78, 1.72, -1);
  }
  return {
    floor,
    drive: (type) => {
      M.material.map = labels[type];
    },
    labels,
  };
}
function lights(scene) {
  const ambient = new T.HemisphereLight(0xfff9ea, 0x597482, 1.01);
  ambient.position.set(0, 0, 130);
  scene.add(ambient);
  const key = new T.DirectionalLight(0xffefd7, 2.81);
  key.position.set(-211, -78, 355);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -281,
    right: 281,
    bottom: -226,
    top: 226,
    near: 50,
    far: 670,
  });
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.normalBias = 0.47;
  key.shadow.bias = -0.00027;
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key);
  const fill = new T.DirectionalLight(0x99deff, 1.33);
  fill.position.set(126, 98, 124);
  scene.add(fill);
  const catchLight = new T.DirectionalLight(0xffdaba, 0.63);
  catchLight.position.set(36, -216, 36);
  scene.add(catchLight);
  return key;
}
function indicators(scene) {
  const spot = draw(64, 64, 1, (c) => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.24, '#ffffff95');
    g.addColorStop(1, '#ffffff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  return Array.from({ length: 4 }, (_, i) => {
    const m = new T.MeshBasicMaterial({ color: 0x302d22 });
    const bulb = new T.Mesh(new T.BoxGeometry(3.47, 2.6, 0.74), m);
    bulb.position.set(99 + i * 5.7, 3, 3.68);
    scene.add(bulb);
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: spot,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0.73,
      }),
    );
    halo.position.copy(bulb.position);
    halo.position.z += 0.88;
    halo.scale.setScalar(16);
    scene.add(halo);
    return (state) => {
      const tint =
        state === 'fail'
          ? 0xff4626
          : state === 'test'
            ? 0xffcb49
            : state === 'pass'
              ? 0x69ffa4
              : 0x34433e;
      m.color.setHex(tint);
      halo.material.color.setHex(tint);
      halo.visible = !!state;
    };
  });
}
function pointCam(cam, controls, focus) {
  const { azimuth, elevation, zoom } = controls;
  const phi = azimuth * rad,
    theta = elevation * rad;
  const distance = (2.25 * Math.max(274, 427 / cam.aspect)) / zoom;
  cam.position
    .copy(focus)
    .addScaledVector(
      v(Math.sin(phi) * Math.cos(theta), -Math.cos(phi) * Math.cos(theta), Math.sin(theta)),
      distance,
    );
  cam.lookAt(focus);
  cam.updateMatrixWorld();
}
function orbit(controls, action) {
  if (action === 'home') Object.assign(controls, { azimuth: -12, elevation: 52, zoom: 1 });
  else if (action === 'top') Object.assign(controls, { azimuth: 0, elevation: 86, zoom: 1 });
  else if (action === 'closer' || action === 'farther')
    controls.zoom = clamp(controls.zoom * (action === 'closer' ? 1.21 : 1 / 1.21), 0.78, 2.67);
  else if (action === 'left' || action === 'right') controls.azimuth += action === 'right' ? 15 : -15;
  else if (action === 'up' || action === 'down')
    controls.elevation = clamp(controls.elevation + (action === 'up' ? 10 : -10), 22, 87);
}
function pointers(canvas, controls, refresh, hit) {
  let drag = null;
  const events = new AbortController();
  const listen = (type, fn) => canvas.addEventListener(type, fn, { signal: events.signal });
  listen('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, a: controls.azimuth, e: controls.elevation, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  listen('pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(x, y) < 5) return;
    drag.moved = true;
    controls.azimuth = drag.a - x * 0.29;
    controls.elevation = clamp(drag.e + y * 0.27, 22, 87);
    refresh();
  });
  listen('pointerup', (e) => {
    if (!drag || !e.isPrimary) return;
    const click = !drag.moved;
    drag = null;
    if (click) hit(e);
  });
  listen('pointercancel', () => {
    drag = null;
  });
  listen('lostpointercapture', () => {
    drag = null;
  });
  return () => events.abort();
}

function positionParts(o, q, expansion) {
  for (const obj of Object.values(o)) {
    obj.position.copy(obj.userData.base);
    obj.visible = true;
  }
  const e = expansion;
  o.eps.position.add(v(q.eps ? 0 : -17, q.eps ? 0 : 14, (q.eps ? 0 : 19) + e * 27));
  o.eps.rotation.x = q.eps ? 0 : 0.31;
  const aux = q.fan === 'aux';
  o.fanPlug.position.add(v(aux ? 15 : 0, aux ? -9 : 0, 0));
  o.m2.position.add(v(-15 * e, q.m2 === 'A' ? 0 : -92.5, 26 * e));
  o.m2.rotation.y = -e * 0.08;
  o.cooler.position.add(v(-30 * e, 10 * e, 69 * e));
  o.cpuRotor.position.add(v(-30 * e, 10 * e, 69 * e));
  o.stick0.position.add(v(-6 * e, 0, 50 * e));
  o.stick1.position.add(v(8 * e, 0, 37 * e));
  o.stick1.visible = q.ram !== 'single';
  o.stick0.rotation.x = q.ram === 'open' ? 0.113 : 0;
  if (q.ram === 'open') {
    o.stick0.position.z += 9;
    o.stick1.position.z += 11;
    o.stick1.rotation.x = 0.113;
  }
  const tilt = -e * 1.37,
    gpu = o.gpu;
  gpu.position.add(v(-12 * e, -144 * e, -18 * e));
  gpu.rotation.x = tilt;
  const offset = v();
  for (const part of [o.gfx0, o.gfx1, o.gpuPlug]) {
    offset.copy(part.userData.base).sub(gpu.userData.base).applyAxisAngle(v(1), tilt);
    part.position.copy(gpu.position).add(offset);
    part.rotation.order = 'XYZ';
    part.rotation.x = tilt;
  }
  if (!q.gpu) o.gpuPlug.position.add(v(23, 5, 21));
  o.gpuPlug.rotation.z = q.gpu ? 0 : -0.47;
  const intake = q.air === 'in';
  o.air.rotation.x = intake ? Math.PI : 0;
  o.air.position.z = (intake ? -1 : 7) + 20 * e;
  o.airRotor.position.z = (intake ? 2 : 4) + 20 * e;
  o.airRotor.rotation.x = o.air.rotation.x;
  for (const part of [o.sata, o.sataPower, o.sataData]) part.position.z += 19 * e;
  if (!q.power) o.sataPower.position.add(v(19, 11, 12));
  if (!q.sata) o.sataData.position.add(v(-13, 10, 12));
  if (q.sata === 2) o.sataPort.position.y = -75;
}
// Test leads land on the moving model's actual connectors.
function network(o, q, xy) {
  const p = {};
  for (const k in o) p[k] = o[k].position;
  const at = (k, x = 0, y = 0, z = 0) => p[k].clone().add(v(x, y, z));
  const rays = {
    eps: [[at('eps', 0, 0, 6), v(-69, 111, 10), v(-68, 80, 11), v(-16, 54, 10)]],
    ram: [[at('stick0', 0, 0, 17), v(57, 47, 10), v(36, 47, 5), v(-16, 54, 10)]],
    gpu: [[at('gpuPlug', 0, 0, 5), at('gpu', 76, 0, 36), at('gpu'), v(-24, -32, 7)]],
    m2: [
      [
        at('m2', 0, 0, 3),
        v(13, q.m2 === 'A' ? -7.5 : -100, 7),
        v(56, q.m2 === 'A' ? -7.5 : -100, 8),
        v(68, -62, 14),
      ],
    ],
    sata: [
      [at('sata', 0, 0, 5), at('sata', -14, 50, 5), at('sataData'), v(139, 9, 16), at('sataPort')],
      [at('sata', 0, 0, 5), at('sata', 13, 50, 5), at('sataPower'), v(246, 18, 5)],
    ],
    cooler: [[at('cpuRotor', 0, 0, 6), at('cooler', 39, 18, 20), at('fanPlug'), v(24, 110, 6)]],
    air: [[at('airRotor'), at('air', 0, q.air === 'out' ? 47 : -47, 16)]],
  };
  return Object.fromEntries(
    Object.entries(rays).map(([k, lines]) => [k, lines.map((pts) => pts.map(xy))]),
  );
}
function anchors(o) {
  const movers = {
    eps: o.eps.position,
    ram: o.stick0.position,
    gpu: o.gpuPlug.position,
    m2: o.m2.position,
    sata: o.sata.position,
    cooler: o.cpuRotor.position,
    air: o.airRotor.position,
  };
  return Object.fromEntries(
    Object.entries(movers).map(([k, p]) => [k, p.clone().add(v(0, 0, k === 'ram' ? 21 : 7))]),
  );
}
export async function makeView(canvas, { pick, overlay, failed, quality = 'normal' }) {
  const settings = {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  };
  const context = canvas.getContext('webgl2', settings);
  if (!context) throw Error('No WebGL 2');
  const renderer = new T.WebGLRenderer({ canvas, context, ...settings });
  renderer.setClearColor(0x243b3d);
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 1, 2400);
  camera.up.set(0, 0, 1);
  const finish = serviceFinish(),
    o = await machine(scene, finish),
    decal = decorate(scene, o);
  const key = lights(scene),
    lightsOn = indicators(scene),
    loom = new Loom(scene, finish);
  const env = softbox();
  scene.environmentRotation.x = Math.PI / 2;
  scene.environmentIntensity = 0.73;
  const controls = {},
    focus = v(38, 0, 20),
    ray = new T.Raycaster(),
    uv = new T.Vector2();
  orbit(controls, 'home');
  let dirty = true,
    inSight = true,
    active = true,
    lastTime = 0,
    expanded = 0,
    clickable = [];
  let state = { setup: idle, drive: 'sata', quality, leds: [], motion: true },
    handle = 0;
  let phases = [0, 0, 0, 0];
  let fitting = null,
    modelState = '',
    previousGraphics = '',
    surfaceKey = '',
    width = 0,
    height = 0,
    angleFrame = 0;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    width = rect.width;
    height = rect.height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
    schedule();
  }
  // A short lift above the socket before a change of position. Only changed
  // parts take the trip. Rebuild the harness so leads stay on their plugs.
  function redrawParts(t = 1) {
    positionParts(o, state.setup, expanded);
    if (fitting && t < 1) {
      const blend = t * t * (3 - 2 * t);
      for (const [name, old] of Object.entries(fitting.from)) {
        const part = o[name];
        const moving =
          old.pos.distanceToSquared(part.position) > 0.0001 ||
          old.visible !== part.visible ||
          old.turn.angleTo(part.quaternion) > 0.001;
        if (!moving) continue;
        const height = name === 'm2' ? 26 : name === 'air' || name === 'airRotor' ? 47 : 9;
        if (!part.visible) {
          part.visible = true;
          part.position.z += 42;
        }
        part.position.lerp(old.pos, 1 - blend);
        part.position.z += Math.sin(t * Math.PI) * height;
        part.quaternion.slerp(old.turn, 1 - blend);
      }
    }
    loom.update(o);
    renderer.shadowMap.needsUpdate = true;
    clickable = [...Object.values(o).filter((x) => x.visible), loom.mesh];
  }
  function rememberFitting() {
    const from = {};
    for (const [key, shape] of Object.entries(o)) {
      const pos = shape.position.clone();
      if (!shape.visible) pos.z += 42;
      from[key] = { pos, turn: shape.quaternion.clone(), visible: shape.visible };
    }
    fitting = { from, started: undefined };
  }
  function apply(s) {
    if (!active) return;
    const previous = state;
    state = { ...state, ...s };
    if (state.quality !== previousGraphics) {
      previousGraphics = state.quality;
      renderer.shadowMap.enabled = state.quality !== 'eco';
      key.castShadow = state.quality !== 'eco';
      scene.environment = state.quality === 'eco' ? null : env;
      renderer.shadowMap.needsUpdate = true;
      resize();
    }
    const next = JSON.stringify(state.setup);
    if (next !== modelState) {
      if (state.focus && state.motion && !state.live && previous.ticket === state.ticket)
        rememberFitting();
      else {
        fitting = null;
        redrawParts();
      }
      modelState = next;
    }
    if (fitting && (!state.motion || state.live)) {
      fitting = null;
      redrawParts();
    }
    decal.drive(state.drive);
    lightsOn.forEach((f, i) => f(state.leds[i]));
    dirty = true;
    schedule();
  }
  function refresh() {
    dirty = true;
    schedule();
  }
  function move(action) {
    orbit(controls, action);
    refresh();
  }
  function schedule() {
    if (inSight && active && !handle && !document.hidden) handle = requestAnimationFrame(draw);
  }
  function draw(now) {
    handle = 0;
    if (!inSight || !active || document.hidden || !width) return;
    const dt = Math.max(0.001, Math.min(0.09, (now - lastTime) / 1000));
    lastTime = now;
    const target = state.explode ? 1 : 0;
    let changed = dirty;
    const moving = expanded !== target;
    if (moving) {
      expanded = state.motion ? clamp(expanded + Math.sign(target - expanded) * dt * 2, 0, 1) : target;
    }
    if (fitting) {
      fitting.started ??= now;
      const fraction = clamp((now - fitting.started) / 315, 0, 1);
      redrawParts(fraction);
      dirty = true;
      changed = true;
      if (fraction >= 1) fitting = null;
    } else if (moving) {
      redrawParts();
      changed = true;
    }
    const turning = state.live && state.motion;
    if (turning && now - angleFrame > (state.quality === 'eco' ? 60 : 29)) {
      const interval = Math.min(0.13, (now - angleFrame) * 0.001);
      angleFrame = now;
      const factor = interval * (state.load ? 1.67 : 1);
      phases = [
        phases[0] + factor * (state.setup.profile === 'quiet' ? 1.6 : 2.1),
        phases[1] + factor * 1.5,
        phases[2] + factor * 1.63,
        phases[3] + factor * 1.85,
      ];
      o.cpuRotor.rotation.z = phases[0];
      o.gfx0.rotation.y = -phases[1];
      o.gfx1.rotation.y = -phases[2];
      o.airRotor.rotation.z = phases[3];
      changed = true;
    }
    if (changed) {
      // Canvas resize clears the backbuffer. Allocate and paint in the same
      // callback, so layout changes cannot expose a blank powered-off board.
      const scale = state.quality === 'eco' ? 0.77 : state.quality === 'fine' ? 1.72 : 1.04;
      const ratio = Math.min(
        window.devicePixelRatio * (state.quality === 'fine' ? 1.42 : 1),
        scale,
        1860 / width,
      );
      const size = [Math.round(width), Math.round(height), ratio].join('/');
      if (size !== surfaceKey) {
        renderer.setPixelRatio(ratio);
        renderer.setSize(Math.round(width), Math.round(height), false);
        surfaceKey = size;
      }
      const map = anchors(o);
      focus.set(39, -8 - expanded * 39, 18 + expanded * 19);
      if (state.focus && width > 425 && height > 410) focus.y -= 22;
      if (state.focus && map[state.focus])
        focus.lerp(
          map[state.focus],
          controls.zoom < 1.15 ? 0.11 : Math.min(0.96, 0.1 + (controls.zoom - 1) * 0.84),
        );
      const cameraZoom = controls.zoom / (1 + 0.35 * expanded);
      pointCam(camera, { ...controls, zoom: cameraZoom }, focus);
      renderer.render(scene, camera);
      if (dirty || target !== expanded || expanded !== draw.prev) {
        const xy = (point) => {
          const p = point.clone().project(camera);
          return [(p.x + 1) * 0.5 * width, (1 - p.y) * 0.5 * height];
        };
        overlay?.(
          Object.fromEntries(Object.entries(map).map(([k, p]) => [k, xy(p)])),
          width,
          height,
          network(o, state.setup, xy),
        );
        draw.prev = expanded;
      }
      dirty = false;
    }
    if (turning || target !== expanded || fitting) schedule();
  }
  function hit(e) {
    const b = canvas.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    uv.set((2 * x) / b.width - 1, 1 - (2 * y) / b.height);
    ray.setFromCamera(uv, camera);
    const item = ray.intersectObjects(clickable, true).find((f) => f.object.visible);
    let k;
    if (item?.object === loom.mesh) k = loom.port(item.faceIndex);
    else if (item?.object === o.board || item?.object.parent === o.board) {
      const { x, y } = item.point;
      if (y > 96 && x < -51 && x > -80) k = 'eps';
      else if (x > 41 && x < 81 && y > -24) k = 'ram';
      else if ((Math.abs(y + 7) < 11 || Math.abs(y + 100) < 11) && x > -69 && x < 18) k = 'm2';
      else if (Math.abs(y + 32) < 9 && x < 31) k = 'gpu';
      else if (x > 97 && y < -34 && y > -92) k = 'sata';
      else if (y > 17 && x > -55 && x < 36) k = 'cooler';
    } else if (item) k = role[item.object.name];
    if (k) pick(k);
  }
  const release = pointers(canvas, controls, refresh, hit);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    inSight = entry.isIntersecting;
    refresh();
  });
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  canvas.addEventListener('webglcontextlost', failed);
  function destroy() {
    active = false;
    cancelAnimationFrame(handle);
    sizes.disconnect();
    visibility.disconnect();
    release();
    document.removeEventListener('visibilitychange', refresh);
    canvas.removeEventListener('webglcontextlost', failed);
    const assets = new Set([env, ...Object.values(decal.labels)]);
    scene.traverse((obj) => {
      if (obj.geometry) assets.add(obj.geometry);
      if (obj.material) {
        assets.add(obj.material);
        if (obj.material.map) assets.add(obj.material.map);
      }
    });
    for (const asset of assets) asset.dispose();
    key.shadow.dispose();
    renderer.dispose();
  }
  apply({});
  resize();
  return { apply, move, destroy };
}
