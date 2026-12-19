# dsh-model-info 0.0.5 测试报告

## 环境与范围

- 日期 2026-12-19，时区 Asia/Shanghai。
- 插件 `0.0.5`，`package.json` 与 `dsh.version` 一致。
- Windows，Node.js `v24.18.0`，npm `12.2.3`，DSH `0.3.0-rc.4`，Chrome 无头浏览器。
- 使用独立 DSH Web profile 和 13 个模拟模型；未调用真实模型服务。

## 自动化与打包

| 检查 | 结果 |
| --- | --- |
| `npm run check` | 通过，两个入口语法检查成功 |
| `npm test` | 39 项通过，失败 0 |
| `npm pack --dry-run --json` | 通过，包名 `dsh-model-info@0.0.5`，包含客户端、宿主入口、补丁、图片和测试文件 |
| `git diff --check` | 通过，Git 提示部分文件下次写入时转换为 CRLF |

单元测试覆盖目录搜索、CLI 分组与开关、选择失败和并发、推理等级继承、标签和团队状态、日期、插槽回退及菜单容器观察与清理。宿主契约测试使用模拟目录。

## 隔离 DSH Web 验证

- 首次打开模型菜单，插件选择器可见。桌面视口 1280 × 850，内容区实测高 320px、宽 580px。
- 全局搜索 `Diagnostic Model 13` 返回 1 项，CLI 开关可勾选。
- 13 个模型的列表内容高 377px，列表视口高 259px，滚动至底部时 `scrollTop` 为 118px。
- 选择第 13 个模型后菜单关闭，触发器显示所选模型。再次打开可见插件菜单入口。
- 将视口调整为 480 × 750 后，窄窗口选择器可见。浏览器未记录控制台错误或页面异常。
- 测试结束后关闭浏览器和隔离服务，删除临时 profile。

## 文件校验

| 文件 | SHA-256 |
| --- | --- |
| `client.js` | `229D5BF602AFDCB891B178F48933A375F90F7469EF9C2F251BCA3D78C3168385` |
| `index.js` | `C197BAD27E52D35309CB1A956BEDCC6A10818F3325CD46973C4D10B4961E518E` |
| `package.json` | `CE49081642A40E663B9536E252DEA9501F10EFACE7731DDE31280C27E8522BCD` |
| `cordis.patch.yml` | `212EBEDDBB8E73EA2A9EEB5E99C7807EF8CC65D357BF05665AD3A955E712F6B5` |

Desktop 安装链接指向当前工作区，链接下的 `client.js` 与源码 SHA-256 一致。

## 验证限制

- CLI 开关的真实 CLI 供应商展示由宿主目录决定。本次浏览器使用模拟 API 模型，CLI 分组由单元测试覆盖。
- 未发送模型请求，未验证真实供应商的推理参数、触控操作、macOS 或 Linux。
- 未确认运行中的 Desktop 窗口已加载当前源码。启用 DS Bot 时，源码变化可能需要在其插件页重新批准。
