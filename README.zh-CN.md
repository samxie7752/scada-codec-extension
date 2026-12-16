# SCADA Codec – OPC UA 状态码与 Modbus 浮点速查解码器（Chrome 扩展）

[English](./README.md) | **简体中文**

专为 SCADA、PLC 与工业物联网（IIoT）工程师打造的 **100% 本地离线** Manifest V3 Chrome 扩展：无需联网即可秒查 **OPC UA 状态码**（含 `.NET`/Java 负 `Int32` 日志）与 **Modbus RTU/TCP Float32 四字节序 / CRC-16**，并支持任意网页划词右键直达 **[scadacodec.com/zh/](https://scadacodec.com/zh/)** 查看动态 SVG 图解。

> **一键安装（免费 · 支持 Chrome / Edge / Brave）：**
> **[前往 Chrome Web Store 安装 SCADA Codec 扩展](https://chromewebstore.google.com/detail/dapgebianmlhhjemifmilgoalkjoagdp)**

---

## 核心功能

- **离线 OPC UA 状态码速查（内置 58 个高频错误中英文修复指南）**
  - 支持十六进制（`0x80340000`）、日志负十进制（`-2144075776`）或符号名（`Bad_NodeIdUnknown`）。
  - 自动标出易漏掉的低 16 位标志位，如 **Bit 7 队列溢出丢数（`0x00000480`）** 与限幅标志。
- **离线 Modbus Float32 四字节序与 CRC-16 校验**
  - 输入 4 字节 Hex（如 `80 00 43 66`）同屏对照 **`ABCD` / `CDAB`（字交换） / `BADC` / `DCBA`** 四种浮点结果。
  - 输入完整 RTU/TCP 报文自动校验 **`CRC-16/MODBUS`（`0xA001`，低字节在前）** 并解析异常码 `0x01–0x0B`。
- **任意网页划词右键直达**
  - 在 Grafana、Kibana、GitHub Issue 或 Wireshark 文本中选中报错码或十六进制报文 → 右键 → **SCADA Codec 工控解码** → 一键在官网打开对应完整可视化工具。
- **原生中英双语（`en` + `zh_CN`）**
  - 默认跟随浏览器语言，弹窗右上角支持一键切换 **EN / 中文**。

---

## 隐私与极简权限承诺

- **仅申请唯一权限**：`"contextMenus"`（右键菜单）。
- **绝不申请** `tabs`、`<all_urls>`、`host_permissions`、`cookies`，不向网页注入任何脚本。
- **零上报、零追踪**：全部弹窗解码逻辑 100% 在本地离线执行，保护工业现场报文安全。

---

## 本地加载体验

1. 克隆仓库：
   ```bash
   git clone https://github.com/samxie7752/scada-codec-extension.git
   ```
2. Chrome / Edge 地址栏打开 `chrome://extensions/` 并开启右上角 **开发者模式**；
3. 点击 **加载已解压的扩展程序**，选择本目录即可立即使用。

---

## 配套项目

- **在线动态 SVG 工具站**：[scadacodec.com/zh/](https://scadacodec.com/zh/)（OPC UA、Modbus、IEC 104 / CP56Time2a、4–20 mA 模拟量换算）
- **工控协议速查手册仓**：[industrial-protocol-cheatsheet](https://github.com/samxie7752/industrial-protocol-cheatsheet)

基于 [MIT 协议](./LICENSE) 开源。
