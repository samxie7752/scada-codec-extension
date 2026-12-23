import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const extensionRoot = path.resolve(__dirname, '..');

const siteArg = process.argv.slice(2).find((arg) => !arg.startsWith('-'));
const siteRoot = path.resolve(siteArg || process.env.SCADA_CODEC_PATH || path.join(extensionRoot, '..', 'scada-codec'));
const opcuaSource = path.join(siteRoot, 'src', 'lib', 'opcua.ts');
const modbusSource = path.join(siteRoot, 'src', 'lib', 'modbus.ts');

if (!fs.existsSync(opcuaSource)) {
  console.log(`[skip] site source not found: ${opcuaSource}`);
  console.log('Pass --site /path/to/scada-codec or set SCADA_CODEC_PATH to enable sync checks.');
  process.exit(0);
}

const D = require(path.join(extensionRoot, 'lib', 'decoders.js'));
const errors = [];

function checkOpcUa() {
  const source = fs.readFileSync(opcuaSource, 'utf8');
  const re = /entry\(\s*(0x[0-9a-fA-F]+|\d+)\s*,\s*'([^']+)'/g;
  const siteCodes = [];
  let match;
  while ((match = re.exec(source)) !== null) {
    siteCodes.push({ code: Number(match[1]) >>> 0, name: match[2] });
  }
  const extMap = new Map(D.OPCUA_STATUS_CODES.map((item) => [item.code, item.name]));
  const siteMap = new Map(siteCodes.map((item) => [item.code, item.name]));

  if (siteCodes.length !== D.OPCUA_STATUS_CODES.length) {
    errors.push(`OPC UA count mismatch: site ${siteCodes.length}, extension ${D.OPCUA_STATUS_CODES.length}`);
  }
  for (const item of siteCodes) {
    if (!extMap.has(item.code)) errors.push(`Missing OPC UA code in extension: 0x${item.code.toString(16).toUpperCase().padStart(8, '0')} ${item.name}`);
    else if (extMap.get(item.code) !== item.name) errors.push(`OPC UA name mismatch for 0x${item.code.toString(16).toUpperCase().padStart(8, '0')}: site ${item.name}, extension ${extMap.get(item.code)}`);
  }
  for (const item of D.OPCUA_STATUS_CODES) {
    if (!siteMap.has(item.code)) errors.push(`Extra OPC UA code in extension: 0x${item.code.toString(16).toUpperCase().padStart(8, '0')} ${item.name}`);
  }
}

function checkModbus() {
  if (!fs.existsSync(modbusSource)) return;
  const source = fs.readFileSync(modbusSource, 'utf8');
  const re = /makeExceptionDetail\(\s*(0x[0-9a-fA-F]+)\s*,\s*'([^']+)'\s*,\s*'([^']+)'/g;
  const siteExceptions = [];
  let match;
  while ((match = re.exec(source)) !== null) {
    siteExceptions.push({ code: Number(match[1]), slugSuffix: match[2], nameEn: match[3] });
  }
  const extList = Object.values(D.MODBUS_EXCEPTIONS);
  if (siteExceptions.length !== extList.length) {
    errors.push(`Modbus exception count mismatch: site ${siteExceptions.length}, extension ${extList.length}`);
  }
  const extByCode = new Map(extList.map((item) => [Number(item.hex), item]));
  for (const item of siteExceptions) {
    const ext = extByCode.get(item.code);
    if (!ext) errors.push(`Missing Modbus exception in extension: 0x${item.code.toString(16).toUpperCase().padStart(2, '0')}`);
    else if (ext.nameEn !== item.nameEn) errors.push(`Modbus exception name mismatch for 0x${item.code.toString(16)}: site ${item.nameEn}, extension ${ext.nameEn}`);
  }
}

checkOpcUa();
checkModbus();

if (errors.length > 0) {
  console.error(`[fail] ${errors.length} sync issue(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`[ok] Extension data matches site source: ${D.OPCUA_STATUS_CODES.length} OPC UA codes, ${Object.keys(D.MODBUS_EXCEPTIONS).length} Modbus exceptions.`);
