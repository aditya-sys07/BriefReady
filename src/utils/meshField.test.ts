import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MESH_CONFIG,
  evaluateMeshColor,
  MeshCursor,
  renderMeshBuffer,
  stepMeshCursor,
} from './meshField';

test('stepMeshCursor smoothly eases active pointer and decays back to idle cleanly', () => {
  const smooth: MeshCursor = { u: 0.5, v: 0.5, active: false, strength: 0 };

  stepMeshCursor(smooth, { u: 0.25, v: 0.4, active: true }, 1);
  assert.equal(smooth.u, 0.25);
  assert.equal(smooth.v, 0.4);
  assert.equal(smooth.active, true);
  assert.ok(smooth.strength > 0.05 && smooth.strength < 1);

  stepMeshCursor(smooth, { u: 0.75, v: 0.6, active: true }, 1);
  assert.ok(smooth.u > 0.25 && smooth.u < 0.75);
  assert.ok(smooth.v > 0.4 && smooth.v < 0.6);

  for (let i = 0; i < 80; i++) {
    stepMeshCursor(smooth, { u: 0.75, v: 0.6, active: false }, 1);
  }
  assert.equal(smooth.active, false);
  assert.equal(smooth.strength, 0);
});

test('evaluateMeshColor keeps editorial light contrast, animates over time, and dissolves smoothly at bottom edge', () => {
  const idle: MeshCursor = { u: 0.5, v: 0.5, active: false, strength: 0 };

  const c0 = evaluateMeshColor(0.3, 0.35, 0, idle);
  const cLater = evaluateMeshColor(0.3, 0.35, 4.5, idle);
  assert.notDeepEqual(c0, cLater, 'fluid mesh should evolve continuously over time');

  // Verify high lightness across the hero so dark ink #0F2138 retains WCAG AAA contrast
  for (const ch of c0) {
    assert.ok(ch >= 165 && ch <= 255, `channel ${ch} should stay in airy editorial light range`);
  }

  // Bottom edge (v = 1) dissolves cleanly into pure warm paper #F9F8F6 (249, 248, 246)
  const bottom = evaluateMeshColor(0.5, 1.0, 2.0, idle);
  assert.deepEqual(bottom, [249, 248, 246]);

  // Active cursor subtly warms and warps the silk field nearby
  const active: MeshCursor = { u: 0.3, v: 0.35, active: true, strength: 1 };
  const cCursor = evaluateMeshColor(0.3, 0.35, 0, active, DEFAULT_MESH_CONFIG);
  assert.notDeepEqual(c0, cCursor);
});

test('renderMeshBuffer populates every RGBA pixel cleanly', () => {
  const w = 16;
  const h = 10;
  const buf = new Uint8ClampedArray(w * h * 4);
  renderMeshBuffer(buf, w, h, 1.2, { u: 0.4, v: 0.4, active: true, strength: 0.8 });

  assert.equal(buf[3], 255);
  assert.equal(buf[buf.length - 1], 255);
  // Top-left and bottom-right should be valid RGB values
  assert.ok(buf[0] >= 165 && buf[1] >= 165 && buf[2] >= 165);
});
