import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
assert.ok(existsSync(new URL('main.ts', root)), 'Renderer must exist');
const crc = bytes => {
  let c = 0xffffffff;
  for (const b of bytes) {
    c ^= b;
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
};
const files = process.argv.slice(2);
assert.equal(files.length, 2, 'Pass two independently rendered PNG paths');
const images = files.map(file => {
  const b = readFileSync(file);
  assert.ok(b.length <= 1048576, 'PNG exceeds one MiB');
  assert.equal(b.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  let p = 8;
  const idat = [];
  let ended = false;
  while (p < b.length) {
    const n = b.readUInt32BE(p);
    const name = b.toString('ascii', p + 4, p + 8);
    const data = b.subarray(p + 8, p + 8 + n);
    assert.equal(crc(b.subarray(p + 4, p + 8 + n)), b.readUInt32BE(p + 8 + n), name + ' CRC');
    if (name === 'IHDR') {
      assert.equal(data.readUInt32BE(0), 1024);
      assert.equal(data.readUInt32BE(4), 1024);
      assert.equal(data[8], 8);
      assert.equal(data[9], 2);
    }
    if (name === 'IDAT') idat.push(data);
    if (name === 'IEND') ended = true;
    p += n + 12;
  }
  assert.ok(ended);
  assert.equal(p, b.length);
  const raw = inflateSync(Buffer.concat(idat));
  assert.equal(raw.length, 1024 * 3073);
  for (let y = 0; y < 1024; y++) assert.equal(raw[y * 3073], 0);
  return { bytes: b.length, sha256: createHash('sha256').update(b).digest('hex') };
});
assert.deepEqual(images[0], images[1], 'Rendering must be byte-identical');
console.log(JSON.stringify({ status: 'PASS', renders: images }, null, 2));
