import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const A = require('../lib/analog420.js');
const R = require('../lib/rs485.js');

function close(actual, expected, digits = 4) {
  assert.ok(Math.abs(actual - expected) < 10 ** -digits, `${actual} !~ ${expected}`);
}

test('4-20mA scaling scales midpoint, NAMUR NE43 bands, and round-trips raw/EU', () => {
  const cfg = { mode: '4-20mA', rawMin: 0, rawMax: 27648, euMin: 0, euMax: 10, euUnit: 'bar' };
  const mid = A.scaleFromSignal(cfg, 12);
  close(mid.percent, 50);
  close(mid.rawCount, 13824, 2);
  close(mid.engineeringValue, 5);
  assert.equal(mid.namurStatus, 'normal');
  assert.equal(A.scaleFromSignal(cfg, 3.2).namurStatus, 'wire_break');
  assert.equal(A.scaleFromSignal(cfg, 3.7).namurStatus, 'under_warning');
  assert.equal(A.scaleFromSignal(cfg, 20.8).namurStatus, 'over_warning');
  assert.equal(A.scaleFromSignal(cfg, 21.5).namurStatus, 'over_fault');
  const fromRaw = A.scaleFromRaw(cfg, 6912);
  close(fromRaw.signal, 8);
  close(fromRaw.engineeringValue, 2.5);
  const fromEu = A.scaleFromEu(cfg, 7.5);
  close(fromEu.signal, 16);
  close(fromEu.rawCount, 20736, 2);
});

test('4-20mA code generator emits SCL, ST, and Python with unsigned handling', () => {
  const cfg = { mode: '4-20mA', rawMin: 0, rawMax: 27648, euMin: 0, euMax: 10, euUnit: 'bar' };
  assert.match(A.generateScalingCode('scl', cfg), /NORM_X/);
  assert.match(A.generateScalingCode('st', cfg), /INT_TO_REAL/);
  assert.match(A.generateScalingCode('python', cfg), /scale_analog/);
  const unsigned16 = { ...cfg, rawMax: 65535 };
  assert.match(A.generateScalingCode('st', unsigned16), /UINT_TO_REAL/);
  assert.match(A.generateScalingCode('scl', unsigned16), /UINT#65535/);
});

test('RS-485 timing computes 9600 8E1 t1.5/t3.5 and recommended timeouts', () => {
  const res = R.calcRs485Timing({ baudRate: 9600, framing: '8E1' });
  assert.equal(res.bitsPerChar, 11);
  close(res.charTimeMs, 1.146, 3);
  close(res.t15Ms, 1.72, 2);
  close(res.t35Ms, 4.01, 2);
  assert.equal(res.t35SpecFixed, false);
  assert.equal(res.specNote, null);
  close(res.reqWireMs, 8 * res.charTimeMs, 6);
  close(res.respWireMs, 9 * res.charTimeMs, 6);
  close(res.roundTripMs, 77.5, 2);
  assert.equal(res.recommendedGatewaySerialTimeoutMs, 300);
  assert.equal(res.recommendedTcpMasterTimeoutMs, 1500);
  close(res.maxPollRateHz, 1000 / 77.5);
});

test('RS-485 timing handles >19200 fixed values, 8N1 note, bus scaling, and invalid inputs', () => {
  const at19200 = R.calcRs485Timing({ baudRate: 19200, framing: '8E1' });
  assert.equal(at19200.t35SpecFixed, false);
  for (const baudRate of [38400, 115200]) {
    const res = R.calcRs485Timing({ baudRate, framing: '8E1' });
    assert.equal(res.t15Ms, 0.75);
    assert.equal(res.t35Ms, 1.75);
    assert.equal(res.t35SpecFixed, true);
  }
  const n81 = R.calcRs485Timing({ baudRate: 9600, framing: '8N1' });
  assert.equal(n81.bitsPerChar, 10);
  assert.match(n81.specNote, /8N1/);
  assert.match(n81.specNote, /8N2/);

  const single = R.calcRs485Timing({ baudRate: 19200, framing: '8E1', slaveCount: 1 });
  const eight = R.calcRs485Timing({ baudRate: 19200, framing: '8E1', slaveCount: 8 });
  close(eight.fullBusCycleMs, single.roundTripMs * 8, 6);
  close(eight.maxPollRateHz, 1000 / Math.max(1, single.roundTripMs), 6);

  const cases = [
    { baudRate: 0, framing: '8E1' },
    { baudRate: -9600, framing: '8N1' },
    { baudRate: Number.NaN, framing: '8O1' },
    { baudRate: 9600, framing: '8N2', slaveCount: 0 },
    { baudRate: 9600, framing: '8N1', slaveCount: -3 },
    { baudRate: 9600, framing: '8E1', requestBytes: 0 },
    { baudRate: 9600, framing: '8E1', requestBytes: -8, responseBytes: 0 },
    { baudRate: 9600, framing: '8E1', slaveTurnaroundMs: -50 },
    { baudRate: 9600, framing: '8E1', slaveTurnaroundMs: Number.NaN },
  ];
  for (const sample of cases) {
    const res = R.calcRs485Timing(sample);
    for (const value of Object.values(res)) {
      if (typeof value === 'number') {
        assert.ok(Number.isFinite(value));
        assert.ok(value >= 0);
      }
    }
    assert.ok(res.roundTripMs > 0);
    assert.ok(res.fullBusCycleMs > 0);
    assert.ok(res.recommendedGatewaySerialTimeoutMs >= 300);
    assert.ok(res.recommendedTcpMasterTimeoutMs >= 1500);
  }
  assert.deepEqual(R.STANDARD_BAUD_RATES, [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200]);
  assert.equal(R.RS485_PRESETS.length, 4);
});
