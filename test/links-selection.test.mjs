import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Links = require('../lib/site-links.js');
const Selection = require('../lib/selection.js');

test('builds localized tool URLs with hash deep links', () => {
  assert.equal(
    Links.buildOpcUaToolUrl('en', '0x80340000'),
    'https://scadacodec.com/tools/opc-ua-status-code-decoder/#code=0x80340000'
  );
  assert.equal(
    Links.buildOpcUaToolUrl('zh', 'Bad_NodeIdUnknown'),
    'https://scadacodec.com/zh/tools/opc-ua-status-code-decoder/#code=Bad_NodeIdUnknown'
  );
  assert.equal(
    Links.buildModbusToolUrl('en', '01 03 00 00 00 02 C4 0B'),
    'https://scadacodec.com/tools/modbus-frame-decoder/#hex=01%2003%2000%2000%2000%2002%20C4%200B'
  );
  assert.equal(
    Links.buildIec104ToolUrl('de', '68 04 07 00 00 00'),
    'https://scadacodec.com/de/tools/iec-104-frame-decoder/#hex=68%2004%2007%2000%2000%2000'
  );
});

test('builds guide links and falls back from German detail pages to English', () => {
  assert.equal(
    Links.buildOpcUaGuideUrl('zh', '0x80340000-bad-nodeidunknown'),
    'https://scadacodec.com/zh/opc-ua-status-code/0x80340000-bad-nodeidunknown/'
  );
  assert.equal(
    Links.buildModbusExceptionGuideUrl('en', '0x0b-gateway-target-device-failed-to-respond'),
    'https://scadacodec.com/modbus-exception-code/0x0b-gateway-target-device-failed-to-respond/'
  );
  assert.equal(
    Links.buildModbusExceptionGuideUrl('de', '0x0b-gateway-target-device-failed-to-respond'),
    'https://scadacodec.com/modbus-exception-code/0x0b-gateway-target-device-failed-to-respond/'
  );
  assert.equal(
    Links.buildAnalog420ToolUrl('de'),
    'https://scadacodec.com/de/tools/4-20ma-scaling-calculator/'
  );
});

test('extracts OPC UA tokens from log selections', () => {
  assert.equal(Selection.extractOpcUaToken('StatusCode: Bad_NodeIdUnknown (0x80340000)'), '0x80340000');
  assert.equal(Selection.extractOpcUaToken('StatusCode: Bad_NodeIdUnknown'), 'Bad_NodeIdUnknown');
  assert.equal(Selection.extractOpcUaToken('error=-2144075776'), '-2144075776');
  assert.equal(Selection.extractOpcUaToken('80340000'), '80340000');
  assert.equal(Selection.extractOpcUaToken('not a code'), '');
});

test('extracts longest Modbus hex byte runs from labeled log lines', () => {
  assert.equal(
    Selection.extractModbusHex('Resp 01 03 04 41 BC 00 00 2F EB'),
    '01 03 04 41 BC 00 00 2F EB'
  );
  assert.equal(
    Selection.extractModbusHex('RX: 0x01, 0x03, 0x00, 0x00, 0x00, 0x02, 0xC4, 0x0B'),
    '01 03 00 00 00 02 C4 0B'
  );
  assert.equal(Selection.extractModbusHex('Bad 01 03 04 41 BC 00 00'), '01 03 04 41 BC 00 00');
  assert.equal(Selection.extractModbusHex('80 00 43 66'), '80 00 43 66');
});
