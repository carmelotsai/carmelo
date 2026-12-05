// film.js: the camera, the train, the steam and the reveal of one segment of the round-island film, shared by every
// scene. The train never stops: each scene runs it along its own line for LEN seconds while the camera follows.
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';

export const ease = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

// shot(t) -> { tgt, azim, pitchDeg, dist, deep? }; onFrame(t, ctx) moves the scene's own things (cars, the sun...)
export function runFilm(H, K, { LEN, CUTS, shot, trainS, ENG, ENGINE_Z, steam = { wind: [0.22, -0.08] }, onFrame = null, life = null, reveal = null }) {
  const STEAM = steam ? K.makeSteam(ENG, ENGINE_Z, trainS, steam) : null;
  const cam = (t) => { const c = shot(t); return { ...c, yaw: c.azim, pos: polarCameraPos({ target: c.tgt, azim: c.azim, pitchDeg: c.pitchDeg, dist: c.dist, time: t }) }; };
  const check = checkContinuity(cam, { duration: LEN, fps: 30, cuts: CUTS });
  if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues);
  let L0 = null, deepNow = null;
  H.setCameraController((t, dt, ctx) => {
    K.placeTrain(trainS(t)); K.updateTraffic?.(t);
    const c = cam(t);
    ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
    ctx.setFocus(...c.tgt); ctx.fitShadow(ctx.lights, ctx.target);
    if (!L0) L0 = { focusBand: ctx.post.o.focusBand, ramp: ctx.post.o.ramp, maxBlur: ctx.post.o.maxBlur };
    const deep = !!c.deep;
    if (deepNow !== deep) { Object.assign(ctx.post.o, deep ? { focusBand: 0.48, ramp: 0.42, maxBlur: 10 } : L0); ctx.post.apply?.(); deepNow = deep; }
    if (onFrame) onFrame(t, ctx);
    if (STEAM) STEAM.update(t, ctx.camera);
  });
  if (life) { life.reset(H.target); H.onStep((t, dt) => life.update(dt, H.target)); }
  H.onRestart(() => { if (life) life.reset(H.target); K.placeTrain(0); });
  if (reveal) K.popWave(reveal);
  H.start();
}

// the side-truck camera's sightline: is (x, z) between the camera and the train at any time in [t0, t1]?
export function sightline(K, tX, tDir, ENGINE_Z, trainS, { t0, t1, off = 0.3, dist = 40, pitch = 38, r = 5.5, side = -1 }) {
  return (x, z) => {
    for (let t = t0; t <= t1; t += 0.4) { const zt = ENGINE_Z + trainS(t) + 0.3, a = tDir(zt) + side * Math.PI / 2 + off, h = dist * Math.cos(pitch * Math.PI / 180);
      const x0 = tX(zt), z0 = zt, dx = Math.sin(a) * h, dz = Math.cos(a) * h, u = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (h * h)));
      if (Math.hypot(x - x0 - dx * u, z - z0 - dz * u) < r) return true; }
    return false;
  };
}
