# SCADA Codec – Industrial Protocol Quick Decoder (Chrome Extension)

**English** | [简体中文](./README.zh-CN.md)

A lightweight, **100% browser-local** Manifest V3 Chrome extension for SCADA, PLC, and Industrial IoT (IIoT) engineers. Decode **OPC UA StatusCodes**, **Modbus RTU/TCP frames & Float32**, **IEC 60870-5-104 / CP56Time2a**, **4–20 mA scaling**, and **RS-485 timing** completely offline — or right-click selected hex on any webpage to open the matching visual decoder on **[scadacodec.com](https://scadacodec.com/)**.

> **Install in 1 Click (Free · Chrome / Edge / Brave):**
> **[SCADA Codec on Chrome Web Store](https://chromewebstore.google.com/detail/dapgebianmlhhjemifmilgoalkjoagdp)**

---

## Features

- **Offline OPC UA StatusCode Decoder (58 curated codes built-in)**
  - Accepts 32-bit hex (`0x80340000`), negative signed Int32 from `.NET` / Java logs (`-2144075776`), or exact symbolic names (`Bad_NodeIdUnknown`).
  - Correctly gates DataValue InfoBits on `InfoType=DataValue` (no false Overflow/Limit flags), maps `Reserved` severity, and highlights hidden lower-16-bit flags such as **Bit 7 Queue Overflow** and **LimitBits**.
- **Offline Modbus RTU/TCP Decoder & Float32 Converter**
  - Auto-detects RTU vs TCP, validates `CRC-16/MODBUS` (`0xA001`, low-byte-first) and TCP MBAP headers, and decodes direction, function code names, 16-bit registers, and coils.
  - Reports RTU CRC failure **frame-length diagnostics** (short/extra/clipped response) and detects frames missing their trailing CRC with the exact wire-order CRC to append.
  - Compares all 4 IEEE 754 Float32 byte orders (**`ABCD`**, **`CDAB`**, **`BADC`**, **`DCBA`**) side-by-side and decodes all 9 standard Modbus exception codes (`0x01`–`0x06`, `0x08`, `0x0A`, `0x0B`).
- **Offline IEC 60870-5-104 / CP56Time2a Decoder**
  - Decodes U / S / I frames (APCI, ASDU, TypeID, VSQ, COT with P/N & Test flags, Originator, Common Address, IOAs, QDS, short floats, timestamps).
  - Bidirectional 7-byte CP56Time2a encoder/decoder with IV/SU flags.
- **4–20 mA / 0–20 mA / 0–10 V Scaling Calculator**
  - Convert between loop signal, span percent, PLC raw count, and engineering unit with Siemens `0–27648`, Rockwell, 12-bit/16-bit presets and NAMUR NE43 fault bands.
  - Generates Siemens SCL / IEC 61131-3 ST / Python snippets with one-click copy.
- **RS-485 Timing & Gateway Timeout Calculator**
  - Computes char time, `t1.5`, `t3.5`, round-trip, full-bus scan cycle, max poll rate, and recommended gateway serial / TCP port 502 timeouts.
- **Right-Click Context Menu Lookup**
  - Highlight a status code or hex frame in Grafana, Kibana, GitHub Issues, Wireshark text exports, or documentation → Right-click → **SCADA Codec** → extract the token and jump straight to the matching decoder on `scadacodec.com`.
- **Trilingual UI (`en` + `zh_CN` + `de`)**
  - Auto-follows browser UI language, with a 1-click **EN / 中文 / DE** toggle in the popup header. `_locales` localizes the manifest name, description, action title, and context-menu labels.

---

## Privacy & Minimal Permissions

This extension is built for strict OT/industrial security standards:
- Requests **ONLY** the `"contextMenus"` permission.
- **No** `tabs`, `<all_urls>`, `host_permissions`, `cookies`, or content script injection.
- **Zero** telemetry, analytics, or server uploads — all popup decoding runs 100% offline.
- `localStorage` is used only to remember the popup language preference.

---

## Install Locally (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/samxie7752/scada-codec-extension.git
   ```
2. Open `chrome://extensions/` in Chrome (or Edge / Brave).
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the cloned `scada-codec-extension` folder.

---

## Development & Tests

```bash
npm test           # Node built-in test runner: OPC UA, Modbus, IEC 104, calculators, links, locales
npm run check:sync # Compare extension data against ../scada-codec (or pass --site /path/to/scada-codec)
npm run pack       # Build dist/scada-codec-extension-v<manifest.version>.zip
```

The extension uses a dependency-free Node test setup. `check:sync` reads the main site's `src/lib/opcua.ts` and `src/lib/modbus.ts` when available and skips with a message otherwise.

---

## Companion Projects

- **Online Visual SVG Tools:** [scadacodec.com](https://scadacodec.com/) (OPC UA, Modbus RTU/TCP, IEC 60870-5-104 / CP56Time2a, 4–20 mA PLC Scaling, RS-485 Timing)
- **Field Cheatsheet Repo:** [industrial-protocol-cheatsheet](https://github.com/samxie7752/industrial-protocol-cheatsheet)

Licensed under [MIT](./LICENSE).
