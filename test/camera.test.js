import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraAngles, frontPitch, overheadHeading } from '../src/camera.js';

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
