// Copperwake's CourierPose.h evaluated for a standing-to-gliding transition.
// air = glide, with no stride, banking, landing or reaching in this study.
export const radians = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const blink = t => {
  const at = (beat) => {
    const x = Math.min(1, Math.abs((t % 7.7) - beat) / .098);
    return 1 - x * x * (3 - 2 * x);
  };
  return 1 - .94 * (at(1.81) + at(5.39) + at(5.72));
};

export function courier(joint, g, t) {
  const side = joint.endsWith('_R') ? 1 : -1;
  const breath = Math.sin(t * 2.45);
  const tilt = -18 * g * g;
  const torso = tilt + .65 * breath;
  const heave = -1.05 + .28 * breath + g * 3.3;
  let pitch = 0, yaw = 0, roll = 0, up = 0, stretch = 1;
  if (joint === 'Body') {
    pitch = torso;
    up = heave;
  } else if (joint === 'Head') {
    pitch = -tilt * .74 + 1.85 * breath;
    yaw = Math.sin(t * 1.13) * 7;
    roll = Math.sin(t * 1.92) * 2.4;
  } else if (joint.startsWith('Eye_')) {
    stretch = blink(t);
  } else if (joint === 'Rotor') {
    roll = (t * 95) % 360;
  } else if (/^(Thigh|Shin|Foot)_/.test(joint)) {
    const leg = 35 + heave;
    const span = leg <= 34.5 ? leg : 35 - .5 / (1 + 2 * (leg - 34.5));
    const bend = Math.acos(span / 35) / radians;
    if (joint.startsWith('Thigh_')) {
      pitch = mix(bend - torso, mix(36 + 15 * side, -6 + 4 * side, g), g);
      roll = -side * 6 * g;
    } else if (joint.startsWith('Shin_')) {
      pitch = mix(-2 * bend, mix(-71 + side * 13, -28 + side * 6, g), g);
    } else {
      pitch = mix(bend, 12 - 6 * g, g);
    }
  } else if (joint.startsWith('UpperArm_')) {
    pitch = -9 + 1.9 * breath - g * 12;
    roll = -side * (10 + 49 * g);
  } else if (joint.startsWith('Forearm_')) {
    pitch = 22 - 15 * g;
    roll = side * 5;
  } else if (joint.startsWith('Hand_')) {
    pitch = 3 * breath;
    yaw = side * (14 + 26 * g);
  } else if (joint.startsWith('Wing_')) {
    roll = side * mix(86 + .8 * breath, -9 + 2.1 * Math.sin(t * 5.6), g);
    pitch = mix(-20, 13, g);
    yaw = side * mix(-33, 3, g);
  } else if (joint.startsWith('WingTip_')) {
    roll = side * mix(-154, -5 + 4 * Math.sin(t * 5.6 - .85), g);
  } else if (joint.startsWith('Scarf')) {
    const link = { ScarfA: 0, ScarfB: 1, ScarfC: 2 }[joint];
    const wave = Math.sin(t * 7.7 - link * 1.12);
    pitch = mix([-1, 13, 25][link], [-4, 4, -2][link], g) + (2 + link * 2) * (1 + g) * wave;
    yaw = [24, 8, 4][link] * (1 - .4 * g) + Math.sin(t * 4.6 - link * .8) * (4 + link * 2);
    roll = wave * (5 + link * 3);
  }
  // Unreal centimetres (forward, right, up) map to GLB metres (right, up, -forward).
  return { x: pitch * radians, y: -yaw * radians, z: -roll * radians, dy: up / 100, stretch };
}

export function prepareRig(id, root, nodes) {
  const parts = nodes.map(({ name }) => root.getObjectByName(name));
  if (id === 'pip') {
    const joints = parts.map(node => ({ node, rest: node.position.y }));
    return (value, time) => {
      for (const { node, rest } of joints) {
        const sample = courier(node.name, value / 100, time);
        node.rotation.set(sample.x, sample.y, sample.z, 'YXZ');
        node.position.y = rest + sample.dy;
        node.scale.y = sample.stretch;
      }
    };
  }
  if (id === 'tram') {
    const leaves = parts.filter(node => /^Leaf[AB]_/.test(node.name));
    // Same local Z travel and opposing leaf groups as Snowline 47 Game/valley.gd.
    return value => {
      for (const leaf of leaves) leaf.position.z = (leaf.name.startsWith('LeafB') ? -.487 : .487) * value / 100;
    };
  }
  if (id === 'tug') return (value, time) => {
    root.rotation.x = value * radians;
    root.rotation.z = Math.sin(time * 1.12) * .015;
    root.position.y = Math.sin(time * 2.888) * .046;
  };
  return value => { root.rotation.z = value * radians; };
}
