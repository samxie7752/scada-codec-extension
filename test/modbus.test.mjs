import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const D = require('../lib/decoders.js');

function hex(bytes) {
  return bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

function rtu(payload) {
  const crc = D.calcModbusCrc16(payload);
  return hex([...payload, crc.lowByte, crc.highByte]);
}

test('computes standard Modbus RTU CRC-16 (poly 0xA001, low byte first)', () => {
  const crc = D.calcModbusCrc16([0x01, 0x03, 0x00, 0x00, 0x00, 0x02]);
  assert.equal(crc.hexWireOrder, 'C4 0B');
  assert.equal(crc.hexWord, '0x0BC4');
});

test('decodes Modbus RTU FC03 request and validates CRC', () => {
  const res = D.inspectModbusQuick('01 03 00 00 00 02 C4 0B');
  assert.equal(res.valid, true);
  assert.equal(res.protocol, 'RTU');
  assert.equal(res.direction, 'Request');
  assert.equal(res.crcValid, true);
  assert.equal(res.crcMissing, false);
  assert.equal(res.unitId, 1);
  assert.equal(res.functionCode, 3);
  assert.equal(res.functionNameEn, 'Read Holding Registers');
  assert.equal(res.startAddress, 0);
  assert.equal(res.quantity, 2);
});

test('decodes Modbus RTU FC03 response with registers and Float32 table', () => {
  const res = D.inspectModbusQuick('01 03 04 41 BC 00 00 2F EB');
  assert.equal(res.valid, true);
  assert.equal(res.direction, 'Response');
  assert.equal(res.crcValid, true);
  assert.equal(res.registers.length, 2);
  assert.equal(res.registers[0].hex, '41BC');
  assert.equal(res.floats.find((r) => r.order === 'ABCD').float32, 23.5);
});

test('decodes Modbus TCP Exception 0x0B', () => {
  const res = D.inspectModbusQuick('00 01 00 00 00 03 01 83 0B');
  assert.equal(res.valid, true);
  assert.equal(res.protocol, 'TCP');
  assert.equal(res.direction, 'Exception');
  assert.equal(res.isException, true);
  assert.equal(res.functionCode, 3);
  assert.equal(res.exceptionCode, 0x0b);
  assert.match(res.exceptionNameEn, /Gateway Target/);
  assert.equal(res.transactionId, 1);
  assert.equal(res.mbapLength, 3);
});

test('converts IEEE 754 Float32 across ABCD / CDAB / BADC / DCBA', () => {
  const rows = D.decodeFloat32AllOrders('E6 66 42 F6');
  assert.ok(rows);
  assert.ok(Math.abs(rows.find((r) => r.order === 'CDAB').float32 - 123.45) < 0.01);
  const four = D.inspectModbusQuick('80 00 43 66');
  assert.equal(four.kind, 'float32');
  assert.equal(four.floats.find((r) => r.order === 'CDAB').float32, 230.5);
});

test('rejects 2-3 byte non-exception fragments as invalid frames', () => {
  assert.equal(D.inspectModbusQuick('01 03').valid, false);
  assert.equal(D.inspectModbusQuick('01 03 00').valid, false);
});

test('detects RTU frames missing their trailing CRC and decodes the PDU', () => {
  const req = D.inspectModbusQuick('01 03 00 00 00 02');
  assert.equal(req.valid, true);
  assert.equal(req.crcMissing, true);
  assert.equal(req.crcIfAppended, 'C4 0B');
  assert.equal(req.direction, 'Request');
  assert.equal(req.startAddress, 0);
  assert.equal(req.quantity, 2);

  const resp = D.inspectModbusQuick('01 03 04 41 BC 00 00');
  assert.equal(resp.valid, true);
  assert.equal(resp.crcMissing, true);
  assert.equal(resp.direction, 'Response');
  assert.equal(resp.registers.length, 2);

  const exc = D.inspectModbusQuick('01 83 0B');
  assert.equal(exc.valid, true);
  assert.equal(exc.crcMissing, true);
  assert.equal(exc.isException, true);
  assert.equal(exc.exceptionCode, 0x0b);
});

test('reports RTU CRC length diagnostics for clipped and bad-CRC frames', () => {
  const clipped = D.inspectModbusQuick('01 03 04 41 BC 00 00 2F');
  assert.equal(clipped.crcValid, false);
  assert.deepEqual(clipped.rtuCrcDiagnostic, {
    status: 'length_ok',
    receivedLength: 8,
    expectedLength: 8,
    possibleClippedResponseExpectedLength: 9,
  });

  const hinted = D.inspectModbusQuick('01 03 04 41 BC 00 00 2F', 'auto', 'response');
  assert.equal(hinted.crcValid, false);
  assert.deepEqual(hinted.rtuCrcDiagnostic, {
    status: 'short',
    receivedLength: 8,
    expectedLength: 9,
    declaredByteCount: 4,
  });

  const complete = D.inspectModbusQuick('01 03 04 41 BC 00 00 00 00');
  assert.deepEqual(complete.rtuCrcDiagnostic, {
    status: 'length_ok',
    receivedLength: 9,
    expectedLength: 9,
    declaredByteCount: 4,
  });

  const extra = D.inspectModbusQuick('01 03 04 41 BC 00 00 B9 6F 00');
  assert.deepEqual(extra.rtuCrcDiagnostic, {
    status: 'extra',
    receivedLength: 10,
    expectedLength: 9,
    declaredByteCount: 4,
  });

  const fc16short = D.inspectModbusQuick('01 10 00 01 00 02 04 00 0A');
  assert.equal(fc16short.functionCode, 16);
  assert.deepEqual(fc16short.rtuCrcDiagnostic, {
    status: 'short',
    receivedLength: 9,
    expectedLength: 13,
    declaredByteCount: 4,
  });
});

test('decodes coils, FC16 writes, and FC01 request disambiguation', () => {
  const coils = D.inspectModbusQuick(rtu([0x01, 0x01, 0x02, 0x0D, 0x0A]));
  assert.equal(coils.valid, true);
  assert.equal(coils.direction, 'Response');
  assert.equal(coils.coils.length, 16);
  assert.deepEqual(coils.coils.slice(0, 4), [true, false, true, true]);

  const write = D.inspectModbusQuick('01 10 00 01 00 02 04 00 0A 01 02 92 30');
  assert.equal(write.valid, true);
  assert.equal(write.functionCode, 16);
  assert.equal(write.registers.length, 2);

  const fc01 = D.inspectModbusQuick(rtu([0x01, 0x01, 0x03, 0x00, 0x00, 0x08]));
  assert.equal(fc01.valid, true);
  assert.equal(fc01.direction, 'Request');
  assert.equal(fc01.startAddress, 0x0300);
  assert.equal(fc01.quantity, 8);
});

test('rejects invalid Modbus TCP MBAP header when TCP mode is forced', () => {
  const badProto = D.inspectModbusQuick('00 01 00 01 00 03 01 83 0B', 'tcp');
  assert.equal(badProto.valid, false);
  const badLen = D.inspectModbusQuick('00 01 00 00 00 05 01 83 0B', 'tcp');
  assert.equal(badLen.valid, false);
});

test('has mathematically valid RTU/TCP sample frames for all 9 standard exception codes', () => {
  const list = Object.values(D.MODBUS_EXCEPTIONS);
  assert.equal(list.length, 9);
  for (const exc of list) {
    const code = Number(exc.hex);
    const rtuRes = D.inspectModbusQuick(rtu([0x01, 0x83, code]));
    assert.equal(rtuRes.valid, true);
    assert.equal(rtuRes.isException, true);
    assert.equal(rtuRes.exceptionCode, code);
    const tcpRes = D.inspectModbusQuick(hex([0x00, 0x01, 0x00, 0x00, 0x00, 0x03, 0x01, 0x83, code]));
    assert.equal(tcpRes.valid, true);
    assert.equal(tcpRes.isException, true);
    assert.equal(tcpRes.exceptionCode, code);
  }
});

test('all shared Modbus frame samples match expected CRC status', () => {
  for (const sample of D.MODBUS_FRAME_SAMPLES) {
    const res = D.inspectModbusQuick(sample.hex);
    assert.equal(res.valid, true);
    if (sample.expectCrcValid !== undefined) {
      assert.equal(res.crcValid, sample.expectCrcValid);
    }
  }
});
