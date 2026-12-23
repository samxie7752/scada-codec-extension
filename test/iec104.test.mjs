import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const I = require('../lib/iec104.js');

test('decodes and re-encodes CP56Time2a timestamps with flags', () => {
  const decoded = I.decodeCp56Time2a('B8 0B 15 0F 1A 05 1A');
  assert.equal(decoded.valid, true);
  assert.equal(decoded.year, 2026);
  assert.equal(decoded.month, 5);
  assert.equal(decoded.day, 26);
  assert.equal(decoded.hours, 15);
  assert.equal(decoded.minutes, 21);
  assert.equal(decoded.seconds, 3);
  assert.equal(decoded.milliseconds, 0);

  const encoded = I.encodeCp56Time2a({
    year: 2026,
    month: 5,
    day: 26,
    hours: 15,
    minutes: 21,
    seconds: 3,
    milliseconds: 0,
    dayOfWeek: 2,
    invalidFlag: true,
    summerTime: true,
  });
  assert.equal(encoded.valid, true);
  assert.equal(encoded.invalidFlag, true);
  assert.equal(encoded.summerTime, true);
  assert.equal(encoded.dayOfWeek, 2);
  assert.equal(I.decodeCp56Time2a(encoded.hex).isoString, '2026-05-26T15:21:03.000');
});

test('decodes IEC 104 U-frame, S-frame, and station interrogation I-frame', () => {
  const u = I.decodeIec104Frame('68 04 07 00 00 00');
  assert.equal(u.valid, true);
  assert.equal(u.format, 'U');
  assert.equal(u.uCommand, 'STARTDT act');

  const s = I.decodeIec104Frame('68 04 01 00 18 00');
  assert.equal(s.valid, true);
  assert.equal(s.format, 'S');
  assert.equal(s.recvSeq, 12);

  const i = I.decodeIec104Frame('68 0E 00 00 00 00 64 01 06 00 01 00 00 00 00 14');
  assert.equal(i.valid, true);
  assert.equal(i.format, 'I');
  assert.equal(i.asdu?.typeId, 100);
  assert.equal(i.asdu?.typeName, 'C_IC_NA_1');
  assert.equal(i.asdu?.cot, 6);
  assert.equal(i.asdu?.commonAddress, 1);
  assert.match(i.asdu?.objects[0].value ?? '', /QOI=20/);
});

test('decodes IEC 104 short float with CP56Time2a', () => {
  const hex = '68 19 02 00 04 00 24 01 03 00 01 00 01 10 00 00 00 BC 41 00 B8 0B 15 0F 1A 05 1A';
  const res = I.decodeIec104Frame(hex);
  assert.equal(res.valid, true);
  assert.equal(res.sendSeq, 1);
  assert.equal(res.recvSeq, 2);
  assert.equal(res.asdu?.typeId, 36);
  assert.equal(res.asdu?.typeName, 'M_ME_TF_1');
  assert.equal(res.asdu?.objects[0].ioa, 4097);
  assert.equal(res.asdu?.objects[0].value, '23.5');
  assert.equal(res.asdu?.objects[0].timestamp, '2026-05-26T15:21:03.000');
});

test('validates all IEC 104 samples and rejects malformed frames', () => {
  for (const sample of I.IEC104_FRAME_SAMPLES) {
    assert.equal(I.decodeIec104Frame(sample.hex).valid, true, sample.label);
  }
  assert.equal(I.decodeIec104Frame('68 08 07 00 00 00 FF FF FF FF').valid, false);
  assert.equal(I.decodeIec104Frame('68 04 0F 00 00 00').valid, false);
  assert.equal(I.decodeIec104Frame('68 05 01 00 18 00 00').valid, false);
  assert.equal(I.decodeCp56Time2a('B8 0B 15 0F 1A 05 64').valid, false);
});
