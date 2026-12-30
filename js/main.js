import { renderer, scene, camera, viewerEl } from './core.js';
import { updateCamera } from './view.js';
import { updateVR } from './vr.js';
import { stepPanorama } from './panos.js';

// ── Render Loop ──────────────────────────────────────────────────
let lastTime = 0;
renderer.setAnimationLoop((time) => {
  const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0.016;
  lastTime = time;
  if (renderer.xr.isPresenting) updateVR(dt, stepPanorama);
  else updateCamera();
  renderer.render(scene, camera);
});

// ── Resize ───────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = viewerEl.clientWidth / viewerEl.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(viewerEl.clientWidth, viewerEl.clientHeight);
});
