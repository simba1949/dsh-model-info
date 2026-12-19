# dsh-model-info 0.0.6 测试报告

## 环境与结论

- 时间：2026-12-19 13:12–13:15（Asia/Shanghai）。
- 源码：`d9eef56`，`package.json` 和 `dsh.version` 均为 `0.0.6`。
- 环境：Windows，Node.js `v24.18.0`，npm `12.2.3`，pnpm `11.28.5`。
- 结果：Desktop 插件安装成功；模型菜单选择 Agnes 3.0 Flash 后，实际请求完成并返回预期文本。

已安装包版本为 `0.0.6`，profile 的 `dsh.profile.bundles` 仍包含该插件。六个发布文件与工作区逐一比较 SHA-256，均一致。

| 文件 | 工作区与安装文件 SHA-256 |
| --- | --- |
| `client.js` | `C98BA233E4FCD8407C4BF032D2BD8EF6F32074B0567F528EBD1EB6A30C9F3673` |
| `index.js` | `2E8D1A3D124168CF345973ABFD20E3EE7BC7633814F9178B31704C25B8EE73C1` |
| `package.json` | `2D8B0D826A4352453ADD1F8A14E553A2A4A5F576F03FBA27C309DF7C67E0A590` |
| `cordis.patch.yml` | `C2C50C42BA0696DF82527987DD3483FB44737F783C80BBE1F4D761641A577986` |

## 实际模型请求

在运行中的 Desktop 新建会话，打开模型菜单，选择供应商 **Agnes**，再选择 **Agnes 3.0 Flash**。发送前输入框显示 `Agnes · Agnes 3.0 Flash · Default`。

- 请求：`这是一次模型连接测试。请仅回复：AGNES_FLASH_OK`
- 响应：`AGNES_FLASH_OK`
- 界面显示：已完成，用时 8 秒；发送后仍显示 Agnes 3.0 Flash。

本次通过 Desktop 界面发送一次请求，确认界面选择和返回结果。

## 自动化与打包

| 检查 | 结果 |
| --- | --- |
| `npm run check` | 通过，两个入口语法检查成功 |
| `npm test` | 46 项通过，失败 0 |
| `npm pack --dry-run --json` | 通过，版本 `0.0.6`，6 个文件；压缩 82,524 B，解压 170,137 B |

本次未重新执行独立代码审查、浏览器视觉测试或其他平台测试。
