// Fit the actual projected vertices, not a bounding sphere around a long vehicle.
// Only recompute the frame when the pose, view or viewport changes.
export function projectedFrame() {
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
  return {
    add(geometry, matrix) {
      const positions = geometry.getAttribute('position');
      const m = matrix.elements;
      for (let i = 0; i < positions.count; ++i) {
        const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
        const depth = -(m[2] * x + m[6] * y + m[10] * z + m[14]);
        const u = (m[0] * x + m[4] * y + m[8] * z + m[12]) / depth;
        const v = (m[1] * x + m[5] * y + m[9] * z + m[13]) / depth;
        left = Math.min(left, u);
        bottom = Math.min(bottom, v);
        right = Math.max(right, u);
        top = Math.max(top, v);
      }
    },
    fit(width, height, margin) {
      const pixelScale = Math.min(width / (right - left), height / (top - bottom)) * margin;
      return { x: (left + right) / 2, y: (bottom + top) / 2, pixelScale };
    },
  };
}

export function project(camera, frame, width, height, zoom) {
  // Principal point shift keeps the subject centred even with asymmetric depth.
  const scale = frame.pixelScale * zoom;
  camera.aspect = width / height;
  camera.fov = Math.atan(height / (2 * scale)) * 360 / Math.PI;
  camera.updateProjectionMatrix();
  const elements = camera.projectionMatrix.elements;
  elements[8] = frame.x * elements[0];
  elements[9] = frame.y * elements[5];
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
