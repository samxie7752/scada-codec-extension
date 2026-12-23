import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const D = require('../lib/decoders.js');

test('OPC UA dataset has 58 unique codes aligned with official hex values', () => {
  assert.equal(D.OPCUA_STATUS_CODES.length, 58);
  assert.equal(new Set(D.OPCUA_STATUS_CODES.map((c) => c.code)).size, 58);
  const byName = new Map(D.OPCUA_STATUS_CODES.map((c) => [c.name, c.code]));
  assert.equal(byName.get('Good_LocalOverride'), 0x00960000);
  assert.equal(byName.get('Bad_SecurityModeInsufficient'), 0x80e60000);
  assert.equal(byName.get('Bad_TooManySessions'), 0x80560000);
  assert.equal(byName.get('Bad_TooManySubscriptions'), 0x80770000);
  assert.equal(byName.get('Bad_MaxConnectionsReached'), 0x80b70000);
});

test('OPC UA parser accepts hex, signed/unsigned decimal, and exact symbolic names', () => {
  assert.equal(D.parseOpcUaInput('0x80340000'), 0x80340000);
  assert.equal(D.parseOpcUaInput('80340000'), 0x80340000);
  assert.equal(D.parseOpcUaInput('2150891520'), 0x80340000);
  assert.equal(D.parseOpcUaInput('-2144075776'), 0x80340000);
  assert.equal(D.parseOpcUaInput('Bad_NodeIdUnknown'), 0x80340000);
  assert.equal(D.parseOpcUaInput('bad_timeout'), 0x800a0000);
});

test('OPC UA parser does not silently guess from ambiguous partial symbolic names', () => {
  assert.equal(D.parseOpcUaInput('Bad_NodeId'), null);
  assert.equal(D.parseOpcUaInput('Bad_'), null);
});

test('OPC UA decoder gates InfoBits on InfoType=DataValue', () => {
  const notUsed = D.decodeOpcUaStatusCode(0x80340080);
  assert.equal(notUsed.infoType, 'NotUsed');
  assert.equal(notUsed.infoBitsApplicable, false);
  assert.equal(notUsed.overflow, false);
  assert.equal(notUsed.limitBits, 'None');
  assert.equal(notUsed.flags.length, 0);

  const composite = D.decodeOpcUaStatusCode(0x80348680);
  assert.equal(composite.infoType, 'DataValue');
  assert.equal(composite.infoBitsApplicable, true);
  assert.equal(composite.severity, 'Bad');
  assert.equal(composite.overflow, true);
  assert.equal(composite.limitBits, 'High');
  assert.equal(composite.structureChanged, true);
  assert.equal(composite.semanticsChanged, false);
  assert.equal(composite.matched?.name, 'Bad_NodeIdUnknown');
});

test('OPC UA decoder maps reserved severity (0b11) to Reserved', () => {
  const res = D.decodeOpcUaStatusCode(0xc0000000);
  assert.equal(res.severity, 'Reserved');
  assert.equal(res.severityBits, '11');
  assert.equal(res.hex, '0xC0000000');
  assert.equal(res.signedInt32, -1073741824);
});

test('OPC UA decoder exposes 32-bit binary and base-code matching', () => {
  const res = D.decodeOpcUaStatusCode(0x80340000 | 0x8000);
  assert.equal(res.binary32.length, 32);
  assert.equal(res.baseHex, '0x80340000');
  assert.equal(res.matched?.name, 'Bad_NodeIdUnknown');
  assert.equal(res.subCodeHex, '0x0034');
});
