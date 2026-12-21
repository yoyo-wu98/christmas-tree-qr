import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cameraAngles,
  cameraFrame,
  flightProgress,
  frontPitch,
  overheadHeading,
} from '../src/camera.js';

const quarter = Math.PI / 2;
const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, a + ' != ' + b);

test('an orbit can always continue to a square QR view without a stop or reversal', () => {
  for (const direction of [-1, 1]) {
    for (let i = -360; i <= 360; i++) {
      const yaw = (i * Math.PI) / 180;
      const end = overheadHeading(yaw, direction);
      const travel = (end - yaw) * direction;
      assert.ok(travel >= quarter * 0.5 - 1e-12 && travel <= quarter * 1.5 + 1e-12);
      approx(end / quarter, Math.round(end / quarter));
      const { theta, turn } = cameraAngles(yaw, end, 1);
      approx(turn, end);
      approx(theta, quarter);
    }
  }
});

test('turn and elevation track the same progress through swipes, pauses and returns', () => {
  for (const start of [-Math.PI, -0.415, 0, 1.5, Math.PI]) {
    for (const direction of [-1, 1]) {
      const end = overheadHeading(start, direction);
      for (const t of [0, 0.01, 0.23, 0.5, 0.86, 0.86, 0.4, 0.95, 0.999, 1, 0.6, 0]) {
        const { turn, theta } = cameraAngles(start, end, t);
        approx((turn - start) / (end - start), t);
        approx((theta - frontPitch) / (quarter - frontPitch), t);
      }
    }
  }
});

test('the same fixed frame fits the tree at every angle, including its widest projection', () => {
  for (const [width, height] of [
    [780, 872],
    [586, 1260],
    [1660, 940],
    [684, 611],
    [1231, 720],
  ]) {
    for (const n of [25, 29, 41, 85, 109]) {
      const cell = 4.54 / n;
      const frame = cameraFrame(width, height, n, cell);
      approx(frame.width / frame.height, width / height);
      assert.ok(frame.width >= 7.85 - 1e-9);
      const scale = height / frame.height;
      assert.ok(scale >= 0.95 * Math.min(width / 7.85, height / 9.38));
      if (frame.dx || frame.dy) {
        approx(scale * cell, Math.round(scale * cell));
        approx(
          (width - n * scale * cell) / 2 - frame.dx * scale,
          Math.round((width - n * scale * cell) / 2 - frame.dx * scale),
        );
      }
      for (let i = 0; i <= 100; i++) {
        const { theta } = cameraAngles(0, quarter, i / 100);
        const s = Math.sin(theta),
          c = Math.cos(theta);
        const top = 7.81 * c + 0.12 * s,
          base = 3.71 * s;
        const high = (top + base + Math.hypot(top - base, 0.67)) / 2;
        const low = -3.58 * s - 0.36 * c;
        assert.ok(high - low + 0.39 <= frame.height);
      }
    }
  }
});

test('steady angular speed through the reveal, short gentle stop, no overshoot after a swipe', () => {
  for (const entry of [0, 0.16, 0.75, 1.35]) {
    const pos = (t) => flightProgress(t, entry);
    approx(pos(0), 0);
    approx(pos(1), 1);
    const velocity = (t) => (pos(t + 0.01) - pos(t)) / 0.01;
    for (const t of [0.12, 0.3, 0.5, 0.73, 0.8, 0.87]) approx(velocity(t), velocity(0.2));
    assert.ok(Math.abs(velocity(0.99)) < 0.01);
    for (let i = 1; i <= 1000; i++) assert.ok(pos(i / 1000) > pos((i - 1) / 1000));
  }
  for (let i = 0; i <= 100; i++) approx(flightProgress(i / 100) + flightProgress(1 - i / 100), 1);
});
