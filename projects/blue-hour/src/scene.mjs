// Forward renderer. World units are metres. Only the last pass writes sRGB.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { field, mountain, woodland, distantPines, smooth } from './land.mjs';
import { verge } from './verge.mjs';
import { contacts, tread } from './traces.mjs';
import { boughs, closeTree, flue, grains } from './forest.mjs';
import { cameraPose } from './camera.mjs';
import common from './shaders/shared.glsl';
import skyVert from './shaders/firmament.vert';
import skyFrag from './shaders/firmament.frag';
import landVert from './shaders/surface.vert';
import ridgeFrag from './shaders/range.frag';
import landFrag from './shaders/surface.frag';
import forestVert from './shaders/forest.vert';
import forestFrag from './shaders/forest.frag';
import screenVert from './shaders/screen.vert';
import finishFrag from './shaders/finish.frag';
import blurFrag from './shaders/bloom.frag';

import weatherVert from './shaders/weather.vert';
import weatherFrag from './shaders/weather.frag';

const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const vertexBase = common.slice(0, common.indexOf('vec3 fog('));
const U = (value) => ({ value });
const materials = ['sprucewood', 'granite', 'clouds', 'powder', 'spruce', 'limbs', 'visibility'];
export function memoryLimit(mode) {
  return mode === 'high' ? 2880000 : mode === 'low' ? 690000 : 1580000;
}
async function requestModel(src) {
  const res = await fetch(src);
  if (!res.ok) throw Error('Missing local model');
  const bytes = await res.arrayBuffer();
  const data = new Uint8Array(bytes);
  let glb = bytes;
  if (data[0] === 31 && data[1] === 139) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    glb = await new Response(stream).arrayBuffer();
  }
  if (glb.byteLength < 100000 || new DataView(glb).getUint32(0, true) !== 0x46546c67)
    throw Error('Invalid model');
  return (await new GLTFLoader().parseAsync(glb, '')).scene;
}
export async function loadArt(folder = 'art/') {
  const tex = new T.TextureLoader();
  const images = await Promise.all([
    requestModel(folder + 'lodge.glb.gz'),
    ...materials.map(async (name) => {
      const t = await tex.loadAsync(folder + name + (name === 'visibility' ? '.png' : '.webp'));
      if (name === 'visibility') {
        t.flipY = false;
        t.generateMipmaps = false;
        t.minFilter = T.LinearFilter;
        return t;
      }
      const color = name === 'spruce' || name === 'limbs';
      if (color) t.colorSpace = T.SRGBColorSpace;
      else t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = color ? 1 : 4;
      return t;
    }),
  ]);
  return { lodge: images[0], ...Object.fromEntries(materials.map((k, i) => [k, images[i + 1]])) };
}
function stage(gpu, high) {
  const ext = gpu.extensions.has('EXT_color_buffer_float');
  const type = ext ? T.HalfFloatType : T.UnsignedByteType;
  const gl = gpu.getContext();
  const supports =
    high &&
    gpu.capabilities.maxSamples >= 4 &&
    (
      gl.getInternalformatParameter(gl.RENDERBUFFER, ext ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES) || []
    ).includes(4);
  const samples = supports ? 4 : 0;
  const target = (depthBuffer = false, n = 0) =>
    new T.WebGLRenderTarget(1, 1, { depthBuffer, type, samples: n });
  const frame = target(true, samples),
    a = target(),
    b = target(),
    reflection = target(true);
  const post = new T.Scene(),
    screenCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2);
  const screen = (f, uniforms) =>
    new T.ShaderMaterial({
      vertexShader: screenVert,
      fragmentShader: f,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
  const finish = screen(finishFrag, {
    frame: U(frame.texture),
    halo: U(b.texture),
    pixel: U(new T.Vector2()),
    exposure: U(1),
    focus: U(0),
    clarity: U(samples ? 0 : 1),
  });
  const blur = screen(blurFrag, {
    frame: U(frame.texture),
    stepSize: U(new T.Vector2()),
    gate: U(1),
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), finish);
  plane.frustumCulled = false;
  post.add(plane);
  function resize(w, h) {
    if (frame.width === w && frame.height === h) return;
    gpu.setSize(w, h, false);
    frame.setSize(w, h);
    finish.uniforms.pixel.value.set(1 / w, 1 / h);
    const tw = Math.max(2, Math.ceil(w / 5)),
      th = Math.max(2, Math.ceil(h / 5));
    a.setSize(tw, th);
    b.setSize(tw, th);
    reflection.setSize(Math.ceil(w * 0.40625), Math.ceil(h * 0.40625));
  }
  function apply(exposure) {
    plane.material = blur;
    blur.uniforms.frame.value = frame.texture;
    blur.uniforms.gate.value = 1;
    blur.uniforms.stepSize.value.set(0.893 / a.width, 0);
    gpu.setRenderTarget(a);
    gpu.render(post, screenCamera);
    blur.uniforms.frame.value = a.texture;
    blur.uniforms.gate.value = 0;
    blur.uniforms.stepSize.value.set(0, 0.993 / a.height);
    gpu.setRenderTarget(b);
    gpu.render(post, screenCamera);
    plane.material = finish;
    finish.uniforms.exposure.value = exposure;
    gpu.setRenderTarget(null);
    gpu.render(post, screenCamera);
  }
  function dispose() {
    plane.geometry.dispose();
    finish.dispose();
    blur.dispose();
    for (const t of [frame, a, b, reflection]) t.dispose();
  }
  return { resize, apply, frame, reflection, dispose };
}
function lights(art, shadowStep) {
  return {
    sunlight: U(vec()),
    moonlight: U(vec()),
    skyLight: U(vec()),
    fogLight: U(vec()),
    horizon: U(vec()),
    zenith: U(vec()),
    cloudLight: U(vec()),
    sunDirection: U(vec(-0.843, 0.338, 0.37).normalize()),
    moonDirection: U(vec(0.741, 0.584, 0.327).normalize()),
    cycle: U(new T.Vector4()),
    lamps: U(new T.Vector4()),
    shadeMap: U(null),
    shadeProjection: U(new T.Matrix4()),
    shadowStep: U(new T.Vector2(1 / shadowStep, 1 / shadowStep)),
    mirrorPass: U(0),
    fine: U(0),
    viewport: U(new T.Vector2()),
    reflection: U(null),
    reflected: U(new T.Matrix4()),
    roomVisibility: U(art.visibility),
    grain: U(art.sprucewood),
    granite: U(art.granite),
    powder: U(art.powder),
    prints: U(tread()),
    footprints: U(null),
    clouds: U(art.clouds),
  };
}
function relight(u, state) {
  const { hour = 0.46, motion = 0, room = true, lanterns = true, snow = 0.25, wind = 1 } = state;
  const warm = 1 - smooth(0.02, 0.526, hour);
  const night = smooth(0.446, 0.99, hour),
    cool = 1 - warm - night;
  const color = (key, a, b, c) => {
    u[key].value.set(
      a[0] * warm + b[0] * cool + c[0] * night,
      a[1] * warm + b[1] * cool + c[1] * night,
      a[2] * warm + b[2] * cool + c[2] * night
    );
  };
  color('sunlight', [1.637, 0.892, 0.437], [0.026, 0.018, 0.036], [0, 0, 0]);
  color('moonlight', [0, 0, 0], [0.022, 0.031, 0.087], [0.093, 0.165, 0.343]);
  color('skyLight', [0.481, 0.579, 0.776], [0.188, 0.278, 0.519], [0.039, 0.074, 0.164]);
  color('fogLight', [0.691, 0.713, 0.826], [0.262, 0.355, 0.566], [0.042, 0.078, 0.164]);
  color('horizon', [1.27, 0.538, 0.271], [0.787, 0.339, 0.326], [0.057, 0.091, 0.171]);
  color('zenith', [0.132, 0.269, 0.53], [0.019, 0.063, 0.193], [0.001, 0.005, 0.021]);
  color('cloudLight', [1.272, 0.653, 0.475], [0.216, 0.184, 0.314], [0.018, 0.031, 0.067]);
  u.cycle.value.set(warm, cool, night, motion);
  u.lamps.value.set(room ? 1 : 0, lanterns ? 1 : 0, snow, wind);
}
function surface(u, source, defines = {}) {
  const label = source?.name || 'Snow';
  const raw = source?.material;
  const interior = label.endsWith('_in');
  const name = label.split('_')[0];
  const shader = new T.ShaderMaterial({
    uniforms: {
      ...u,
      pigment: U(raw?.color || new T.Color(0xe4f0ff)),
      physical: U(new T.Vector2(raw?.roughness || 0.87, raw?.metalness || 0.0)),
      interior: U(+interior),
      timber: U(+/^(Larch|Cedar|Scorch|Ash|Pine|Beam|Bark|Endgrain)$/.test(name)),
      masonry: U(+/^(Slate|Basalt)$/.test(name)),
      fabric: U(+/^(Linen|Fleece|Moss)$/.test(name)),
      frozen: U(+(name === 'Snow')),
      luminous: U({ Wick: 1, Lamps: 2, Loft: 2, Flame: 3 }[name] || 0),
    },
    defines,
    vertexShader: vertexBase + landVert,
    fragmentShader: common + landFrag,
    side: T.DoubleSide,
    transparent: !!defines.WINDOW,
    depthWrite: !defines.WINDOW,
  });
  if (defines.WINDOW) shader.forceSinglePass = true;
  return shader;
}
function makeSpace(art, u, detailed) {
  const scene = new T.Scene();
  const placed = [];
  function add(mesh, cast = false, reflect = true) {
    mesh.frustumCulled = false;
    mesh.userData.occluder = cast;
    mesh.userData.reflect = reflect;
    scene.add(mesh);
    placed.push(mesh);
    return mesh;
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1600, 46, 19),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: u,
      vertexShader: vertexBase + skyVert,
      fragmentShader: common + skyFrag,
    })
  );
  sky.renderOrder = -5;
  add(sky);
  for (let i = 0; i < 2; i++)
    add(
      new T.Mesh(
        mountain(i, detailed),
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: { ...u, farRange: U(i) },
          vertexShader: vertexBase + landVert,
          fragmentShader: common + ridgeFrag,
        })
      )
    );
  const points = woodland(detailed);
  u.footprints.value = contacts(points);
  add(new T.Mesh(field(detailed), surface(u, null, { FIELD: 1 })), true);
  const details = verge();
  for (const [name, geometry] of Object.entries(details)) {
    const material = surface(u, { name: name === 'cap' ? 'Snow' : name, material: null }, {});
    material.uniforms.pigment.value = new T.Color(name === 'grass' ? 0x926f38 : 0x555e61);
    if (name === 'stone') material.uniforms.masonry.value = 1;
    add(new T.Mesh(geometry, material), true);
  }
  const house = art.lodge.clone();
  house.traverse((piece) => {
    if (!piece.isMesh) return;
    const node = piece.clone();
    node.geometry.setAttribute('trim', node.geometry.getAttribute('uv1'));
    node.geometry.setAttribute('stain', node.geometry.getAttribute('color'));
    const glass = piece.name.startsWith('Glass');
    node.material = surface(u, piece, glass ? { HOUSE: 1, WINDOW: 1 } : { HOUSE: 1 });
    add(node, !glass && !/Ice|Flame|Wick|Lamps/.test(node.name), false);
  });
  const group = boughs(points, detailed);
  function trees(geometry, grove, defines, cast = false) {
    const tree = new T.Mesh(
      geometry,
      new T.ShaderMaterial({
        defines,
        vertexShader: vertexBase + forestVert,
        fragmentShader: common + forestFrag,
        side: T.DoubleSide,
        uniforms: { ...u, grove: U(grove) },
      })
    );
    add(tree, cast);
    tree.userData.plant = true;
  }
  trees(group.trunk, art.sprucewood, { TRUNK: 1 }, true);
  trees(group.sprays, art.limbs, { SPRAY: 1 }, true);
  trees(distantPines(points.filter((p) => !closeTree(p))), art.spruce, {}, false);
  const atmosphere = (defines) =>
    new T.ShaderMaterial({
      defines,
      uniforms: u,
      vertexShader: vertexBase + weatherVert,
      fragmentShader: common + weatherFrag,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: T.DoubleSide,
      forceSinglePass: true,
    });
  const smoke = add(new T.Mesh(flue(), atmosphere({ PLUME: 1 })), false, false);
  smoke.renderOrder = 8;
  const flakes = add(new T.Points(grains(detailed ? 5130 : 2370), atmosphere({})), false, false);
  flakes.renderOrder = 10;
  return { scene, placed, smoke, flakes };
}
function sunMask(gpu, space, u, size) {
  const depth = new T.WebGLRenderTarget(size, size, {
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType),
  });
  const light = new T.OrthographicCamera(-16, 16, 16, -16, 0.54, 76);
  light.position.copy(u.sunDirection.value).multiplyScalar(36);
  light.position.y += 2;
  light.lookAt(0, 2, 0);
  light.updateMatrixWorld(true);
  const blank = new T.MeshDepthMaterial({ side: T.DoubleSide });
  const keep = [];
  for (const node of space.placed) {
    if (!node.userData.occluder) {
      node.visible = false;
      continue;
    }
    keep.push([node, node.material]);
    if (node.userData.plant) {
      const shade = new T.ShaderMaterial({
        uniforms: node.material.uniforms,
        vertexShader: node.material.vertexShader,
        fragmentShader: node.material.fragmentShader,
        side: T.DoubleSide,
        defines: { ...node.material.defines, TREE_DEPTH: 1 },
      });
      node.material = shade;
    } else node.material = blank;
  }
  gpu.setRenderTarget(depth);
  gpu.render(space.scene, light);
  gpu.setRenderTarget(null);
  for (const [node, original] of keep) {
    if (node.material !== blank) node.material.dispose();
    node.material = original;
  }
  blank.dispose();
  for (const node of space.placed) node.visible = true;
  u.shadeProjection.value.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse);
  u.shadeMap.value = depth.depthTexture;
  return depth;
}
function mirror(gpu, space, u, target, camera) {
  // Real view reflected in the large front pane. Exclude the house itself and
  // discard reflected landscape fragments behind the plane of the glass.
  const reflected = camera.clone();
  const point = camera.getWorldDirection(vec()).add(camera.position);
  reflected.position.z = 6.35 - camera.position.z;
  point.z = 6.35 - point.z;
  reflected.lookAt(point);
  reflected.updateMatrixWorld(true);
  u.reflected.value.multiplyMatrices(reflected.projectionMatrix, reflected.matrixWorldInverse);
  for (const node of space.placed) node.visible = node.userData.reflect;
  u.mirrorPass.value = 1;
  u.reflection.value = null;
  gpu.setRenderTarget(target);
  gpu.render(space.scene, reflected);
  for (const node of space.placed) node.visible = true;
  u.mirrorPass.value = 0;
  u.reflection.value = target.texture;
}
export function createView(canvas, art, mode = 'high') {
  const high = mode === 'high',
    detailed = mode !== 'low';
  const gpu = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: 'default',
    preserveDrawingBuffer: false,
  });
  let failure = false;
  gpu.debug.onShaderError = (gl, p, v, f) => {
    failure = true;
    console.error('GLSL', gl.getProgramInfoLog(p), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f));
  };
  gpu.info.autoReset = false;
  const size = high ? 2048 : 1024;
  const pass = stage(gpu, high);
  const cam = new T.PerspectiveCamera(39, 1, 0.12, 2680);
  const u = lights(art, size);
  u.fine.value = high ? 1 : 0;
  relight(u, {});
  const space = makeSpace(art, u, detailed);
  const depth = sunMask(gpu, space, u, size);
  let reflectionKey = '',
    last = -100;
  function draw(state, width, height) {
    gpu.info.reset();
    pass.resize(width, height);
    relight(u, state);
    const a = width / height,
      v = cameraPose(state, a);
    cam.aspect = a;
    cam.fov = v.fov;
    cam.position.set(v.x, v.y, v.z);
    cam.lookAt(v.tx, v.ty, v.tz);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    if (high) {
      const key = [
        state.hour,
        state.view,
        state.yaw,
        state.pitch,
        state.zoom,
        state.tour,
        width,
        height,
      ].join('-');
      if (reflectionKey !== key || Math.abs(last - state.motion) > 0.48) {
        mirror(gpu, space, u, pass.reflection, cam);
        last = state.motion;
        reflectionKey = key;
      }
    }
    space.flakes.visible = u.lamps.value.z > 0;
    space.smoke.visible = u.lamps.value.x > 0;
    u.viewport.value.set(width, height);
    gpu.setRenderTarget(pass.frame);
    gpu.render(space.scene, cam);
    pass.apply((state.exposure ?? 1) * (1.02 - 0.11 * u.cycle.value.x + 0.04 * u.cycle.value.z));
    if (failure) throw Error('Unsupported shader');
    return { calls: gpu.info.render.calls, triangles: gpu.info.render.triangles };
  }
  function dispose() {
    pass.dispose();
    depth.dispose();
    u.prints.value.dispose();
    u.footprints.value.dispose();
    for (const key of materials) {
      art[key].dispose();
      art[key].needsUpdate = true;
    }
    for (const node of space.placed) {
      node.geometry.dispose();
      node.material.dispose();
    }
    gpu.resetState();
    gpu.dispose();
  }
  return { draw, dispose, gpu };
}
