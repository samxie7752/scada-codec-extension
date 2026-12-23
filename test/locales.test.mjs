import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
}

test('_locales en, zh_CN, and de expose the same manifest/menu keys', () => {
  const en = readJson('_locales/en/messages.json');
  const zh = readJson('_locales/zh_CN/messages.json');
  const de = readJson('_locales/de/messages.json');
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) {
    assert.ok(en[key].message);
    assert.ok(zh[key].message);
    assert.ok(de[key].message);
  }
});

test('popup UI dictionaries keep en / zh / de keys 1:1', () => {
  const source = fs.readFileSync(path.join(root, 'popup.js'), 'utf8');
  const start = source.indexOf('const UI = ');
  const end = source.indexOf('\n  };', start) + 4;
  assert.ok(start >= 0 && end > start);
  const sandbox = {};
  vm.runInNewContext(source.slice(start, end).replace('const UI =', 'this.UI ='), sandbox);
  const en = Object.keys(sandbox.UI.en).sort();
  const zh = Object.keys(sandbox.UI.zh).sort();
  const de = Object.keys(sandbox.UI.de).sort();
  assert.deepEqual(zh, en);
  assert.deepEqual(de, en);
});
