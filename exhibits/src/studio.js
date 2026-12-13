import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { direction, clamp } from './catalog.js';
import { prepareRig, radians } from './rig.js';
import { projectedFrame, project } from './frame.js';
import { lighting } from './lighting.js';
import { wireMaterial } from './wire.js';

function inventory(scene, json) {
  const finishes = new Map(), surfaces = [];
  let triangles = 0, vertices = 0;
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.receiveShadow = mesh.castShadow = true;
    const { geometry, material } = mesh;
    const count = geometry.attributes.position.count;
    const faces = (geometry.index?.count ?? count) / 3;
    triangles += faces;
    vertices += count;
    if (!finishes.has(material.name)) finishes.set(material.name, {
      name: material.name, hex: '#' + material.color.getHexString().toUpperCase(),
      metal: material.metalness, rough: material.roughness, triangles: 0,
    });
    finishes.get(material.name).triangles += faces;
    surfaces.push({ mesh, geometry, material });
  });
  const stats = { triangles, vertices, meshes: json.meshes.length, materials: [...finishes.values()] };
  stats.materials.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  return { surfaces, stats };
}

export async function makeStudio(canvas, id, item) {
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) throw Error('webgl');
  const renderer = new T.WebGLRenderer({ canvas, context, ...options });
  const { scene: rig, parser } = await new GLTFLoader().loadAsync('./' + id + '.glb');
  const { stats, surfaces } = inventory(rig, parser.json);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera();
  const pose = prepareRig(id, rig, parser.json.nodes);
  const ray = new T.Raycaster();
  const wire = wireMaterial();
  scene.add(rig);
  const box = new T.Box3().setFromObject(rig, true);
  const center = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3());
  const distance = Math.max(size.x, size.y, size.z) * 2.45;
  camera.near = distance * .05;
  camera.far = distance * 3;
  const relight = lighting(renderer, scene, center, size, id);
  const matrix = new T.Matrix4(), target = new T.Vector3();
  const viewPoint = new T.Vector3();
  let width = 0, height = 0, frameKey = '', frame;
  let mode = '';
  const pickables = new Map();
  function appearance(state) {
    const key = [state.wire, state.solo, state.material].join('/');
    if (mode === key) return;
    pickables.clear();
    for (const surface of surfaces) {
      const { mesh, geometry, material } = surface;
      const visible = !state.solo || state.material === material.name;
      mesh.geometry = state.wire
        ? (surface.edges ??= geometry.index ? geometry.toNonIndexed() : geometry)
        : geometry;
      mesh.material = state.wire ? wire : material;
      // A joint can itself be a mesh. Excluding a parent from the camera
      // layers leaves the transforms of selected child joints intact.
      mesh.layers.set(visible ? 0 : 1);
      mesh.castShadow = visible && !state.wire;
      if (visible) pickables.set(mesh, material.name);
    }
    mode = key;
  }

  function projection(state) {
    const view = item.views[state.view];
    const angles = direction(view, width / height);
    const yaw = (angles.yaw + state.orbitX) * radians;
    const pitch = clamp(angles.pitch + state.orbitY, -89.9, 89.9) * radians;
    viewPoint.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    target.copy(center);
    const detail = view.target && !state.solo;
    if (detail) {
      target.fromArray(view.target);
      const pivot = view.anchor ? rig.getObjectByName(view.anchor) : rig;
      pivot.localToWorld(target);
    }
    camera.position.copy(viewPoint).multiplyScalar(distance).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    if (detail) {
      frame = { x: 0, y: 0, pixelScale: distance * Math.min(width, height * (view.wide || 1)) * .93 / view.span };
      frameKey = '';
    } else {
      const key = [yaw, pitch, width, height, state.solo ? state.material : '', state.playing ? 'run' : state.value,
        state.playing ? '' : state.time].join('/');
      if (frameKey !== key) {
        const bounds = projectedFrame();
        const sample = () => {
          rig.updateMatrixWorld(true);
          for (const { geometry, mesh } of surfaces) {
            // An isolated finish can be far outside the chosen detail, for
            // example roof snow while the camera is studying the bogie.
            if (state.solo && !pickables.has(mesh)) continue;
            bounds.add(geometry, matrix.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld));
          }
        };
        // One envelope for a whole playback cycle keeps the camera still.
        if (state.playing && id !== 'tram') {
          for (let i = 0; i <= 4; i++) {
            pose(item.min + (item.max - item.min) * i / 4, item.seconds * i / 4);
            sample();
          }
          pose(state.value, state.time);
        }
        sample();
        frame = bounds.fit(width, height, state.playing ? .90 : .95);
        frameKey = key;
      }
    }
    const scale = frame.pixelScale * state.zoom;
    project(camera, {
      ...frame, x: frame.x - state.panX * width / scale, y: frame.y + state.panY * height / scale,
    }, width, height, state.zoom);
    relight(yaw, pitch, state.wire, state.solo, Boolean(view.wide));
  }

  return {
    stats,
    draw(state) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const density = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1), Math.sqrt(1_750_000 / (w * h)));
      if (width !== w || height !== h || renderer.getPixelRatio() !== density) {
        width = w;
        height = h;
        renderer.setDrawingBufferSize(w, h, density);
      }
      appearance(state);
      pose(state.value, state.time);
      projection(state);
      renderer.render(scene, camera);
    },
    pick(clientX, clientY) {
      const bounds = canvas.getBoundingClientRect();
      ray.setFromCamera({
        x: (clientX - bounds.left) * 2 / bounds.width - 1,
        y: 1 - (clientY - bounds.top) * 2 / bounds.height,
      }, camera);
      const hit = ray.intersectObjects([...pickables.keys()], false)[0];
      return hit && pickables.get(hit.object);
    },
  };
}
