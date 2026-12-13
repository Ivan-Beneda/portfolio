import * as T from 'three';

// A small local reflection studio. PMREM filters the strip lights at different
// roughness levels, so even the brass and the painted highlights read at rest.
function studioMap(renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return null;
  const room = new T.Scene();
  room.background = new T.Color(.14, .17, .21);
  const plane = new T.PlaneGeometry();
  function panel(x, y, z, w, h, color) {
    const light = new T.Mesh(plane, new T.MeshBasicMaterial({ color: new T.Color(...color) }));
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    light.lookAt(0, 0, 0);
    room.add(light);
  }
  panel(-3, 3, 2, 4.8, 3, [6.8, 6.2, 5.4]);
  panel(3, .7, 2, .95, 4, [5.2, 6.1, 7.5]);
  panel(.7, -.85, 3, 5, .47, [1.8, 2.1, 2.8]);
  panel(-2, -.8, -3, 4.8, .75, [3, 2.8, 2.8]);
  panel(1, 3, -3, 2.5, 3.2, [4, 5.1, 6.7]);
  const filter = new T.PMREMGenerator(renderer);
  const map = filter.fromScene(room, .04, .1, 12, { size: 64 });
  filter.dispose();
  plane.dispose();
  room.children.forEach(p => p.material.dispose());
  return map.texture;
}

function contactMark() {
  // A soft contact patch complements the projected shadow under the keel and wheels.
  const size = 96;
  const values = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; ++y) {
    for (let x = 0; x < size; ++x) {
      const d = ((x + .5) * 2 / size - 1) ** 2 + ((y + .5) * 2 / size - 1) ** 2;
      values[4 * (y * size + x) + 3] = 255 * Math.max(0, 1 - d) ** 2;
    }
  }
  const map = new T.DataTexture(values, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
  }));
}

export function lighting(renderer, scene, center, size, id) {
  const scale = Math.max(size.x, size.y, size.z);
  scene.environment = studioMap(renderer);
  scene.environmentIntensity = .76;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const key = new T.DirectionalLight(0xfff0e2, 2.42);
  const rim = new T.DirectionalLight(0xaadaff, 3.4);
  scene.add(key, rim, key.target, rim.target, new T.HemisphereLight(0xe4f0ff, 0xd7bfa9, .41));
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const s = .82 * scale;
  Object.assign(key.shadow.camera, { near: .15 * s, far: 7 * s, left: -s, right: s, top: s, bottom: -s });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -.00024;
  key.shadow.normalBias = .002 * scale;
  key.shadow.radius = 3.2;
  rim.target.position.copy(center);
  key.target.position.copy(center);
  const shadow = new T.Mesh(new T.PlaneGeometry(5 * s, 5 * s),
    new T.ShadowMaterial({ transparent: true, depthWrite: false }));
  const contact = contactMark();
  const footprint = { pip: [.92, .61], tram: [5, 16], tug: [5.2, 2.4], lark: [10, 5] }[id];
  contact.scale.set(...footprint, 1);
  const { x, z } = center;
  const floor = center.y - size.y / 2 - (id === 'tug' ? .19 : id === 'lark' ? 2.4 : .005);
  for (const plane of [shadow, contact]) {
    // Fade only the floor where a projected shadow reaches the lower viewport edge.
    plane.material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <premultiplied_alpha_fragment>',
        'gl_FragColor.a *= smoothstep(0., 48., gl_FragCoord.y);\n#include <premultiplied_alpha_fragment>');
    };
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, floor, z);
    scene.add(plane);
  }
  return (yaw, pitch, wire, solo, undercarriage) => {
    renderer.toneMappingExposure = undercarriage ? 1.48 : 1;
    const opacity = Math.max(0, Math.min(1, (pitch - .02) * 6)) * (wire || solo ? 0 : 1);
    contact.visible = shadow.visible = opacity > 0;
    shadow.material.opacity = opacity * (id === 'lark' ? .09 : .21);
    contact.material.opacity = opacity * (id === 'lark' ? .22 : .64);
    scene.environmentRotation.y = yaw;
    key.position.set(-1.65, undercarriage ? -.4 : 2.3, 1.6).applyAxisAngle(T.Object3D.DEFAULT_UP, yaw).multiplyScalar(scale).add(center);
    rim.position.set(1.7, 1.27, -2).applyAxisAngle(T.Object3D.DEFAULT_UP, yaw).multiplyScalar(scale).add(center);
  };
}
