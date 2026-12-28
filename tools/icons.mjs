// Minimal geometric house + 5% Infonavit mortgage mark in #f5f3ec on #345747.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.036;
  const roofLeft = [0.22 * n, 0.48 * n];
  const roofPeak = [0.50 * n, 0.24 * n];
  const roofRight = [0.78 * n, 0.48 * n];
  const wallLeft = 0.29 * n;
  const wallRight = 0.71 * n;
  const wallTop = 0.44 * n;
  const wallBot = 0.76 * n;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const onRoof =
        distToSegment(px, py, roofLeft[0], roofLeft[1], roofPeak[0], roofPeak[1]) < stroke ||
        distToSegment(px, py, roofPeak[0], roofPeak[1], roofRight[0], roofRight[1]) < stroke;
      const onWalls =
        distToSegment(px, py, wallLeft, wallTop, wallLeft, wallBot) < stroke ||
        distToSegment(px, py, wallRight, wallTop, wallRight, wallBot) < stroke ||
        distToSegment(px, py, wallLeft, wallBot, wallRight, wallBot) < stroke;
      const onSlash = distToSegment(px, py, 0.43 * n, 0.66 * n, 0.57 * n, 0.48 * n) < stroke * 0.78;
      const onDot1 = Math.hypot(px - 0.44 * n, py - 0.50 * n) < stroke * 0.92;
      const onDot2 = Math.hypot(px - 0.56 * n, py - 0.64 * n) < stroke * 0.92;

      const ink = onRoof || onWalls || onSlash || onDot1 || onDot2;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
