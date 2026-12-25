# dsh-model-info

DeepSeek Harness 的模型选择与信息展示插件。按供应商浏览模型，在输入框查看当前模型、推理等级和团队协作状态。

![模型标签与团队协作状态](./assets/deepseek-max.png)

## 功能

- **模型目录**：左栏选择供应商，右栏选择模型。长列表可独立滚动，搜索框保持可见。支持全局搜索和供应商内搜索；窄窗口使用两页导航。
- **固定展示区**：目录宽度最高 600px，内容区高 250px；窗口较小时自动收缩。切换供应商或搜索时保持内容区高度，长列表在内部滚动。
- **CLI 显示开关**：模型目录中可勾选「显示 CLI 供应商」。默认隐藏，设置保存在当前客户端；开关同时影响目录和全局搜索。
- **模型标签**：显示供应商、原生徽标、模型名和推理等级。仅显示模型提供的日期元数据。
- **推理等级**：优先使用调用方指定且模型支持的等级。切换模型时继承当前推理等级，必要时降档。当前实际等级为 `Off` 时，会继承到提供关闭档的目标模型。自动选择最低档时跳过关闭档。未声明可选等级时显示 `Default`。
- **团队状态**：图标显示智能体团队协作是否开启。

## 安装

先启动一次 Harness Desktop 以初始化 profile，然后完全退出 Desktop。安装 GitHub 版本：

```powershell
dsh plugin --profile desktop add git+https://github.com/simba1949/dsh-model-info.git
```

重新打开 Desktop，在「插件」页确认 `dsh-model-info` 已启用。

卸载：

```powershell
dsh plugin --profile desktop remove dsh-model-info
```

### Windows 找不到 `dsh`

如果 PowerShell 中 `Get-Command dsh` 找不到命令，请直接使用 Desktop 随附的 `dsh.cmd`。将示例中的安装目录替换为本机 `DeepSeek Harness.exe` 所在目录。

```powershell
$dshCli = 'D:\AI\Agent\DeepSeekHarness\resources\runtime\cli\bin\dsh.cmd'
& $dshCli --version
& $dshCli plugin --profile desktop add git+https://github.com/simba1949/dsh-model-info.git
```

卸载时运行 `& $dshCli plugin --profile desktop remove dsh-model-info`。

## 使用

1. 打开输入框底部的模型菜单，选择「模型」。
2. 在供应商目录中浏览，或使用搜索框查找模型。
   如需选择 CLI 适配器，勾选「显示 CLI 供应商」。
3. 打开「推理等级」选择模型支持的等级。用方向键移动焦点，按 `Tab` 确认。第三方模型声明 `Off` 时可以手动选择。DeepSeek 账号和官方 API 路由沿用宿主规则，仅在 `Off` 是模型默认档时提供此选项。选择失败时会显示提示，原选择保留。

查看历史会话不会修改模型选择。原生 `/model` 可能传入目标模型的默认等级；插件将传入且支持的等级视为显式选择。插件的模型目录不传等级，因此按上述继承规则处理。

## 兼容与排查

- 模型和等级以 Harness 会话目录为准。宿主拒绝继承的等级时，插件依次尝试更低档，最后使用适配器默认值。
- Harness `0.3.0-rc.5` 的标准会话模型目录没有独立的发布日期或快照日期字段。只有宿主实际传递日期元数据时才显示日期，插件不会从模型名、ID 或徽标推测日期。
- 若菜单无法识别宿主结构，插件保留原生入口。更新 Harness 后需复核菜单与插槽兼容性。
- 如果同时启用了 DS Bot，插件源码修改或升级后可能触发其内容指纹校验。请进入 DS Bot 的「设置 → 插件」，找到 `dsh-model-info`，点击「批准」重新授权当前版本，再确认插件已启用。

  ![DS Bot 插件页重新批准 dsh-model-info](./assets/ds-bot-approve.jpg)
- 若发送后等级变为 Low，检查其他插件是否锁定等级。例如 `dsh-infinite-gen-n` 支持通过 `GEN4_EFFORT=auto` 关闭等级锁定；该变量须在 Desktop 宿主启动时可用。

## 开发与验证

源码使用 Harness 的模型标签、菜单选项和详情面板插槽。修改后可用以下命令进行语法检查和单元测试：

```powershell
npm run check
npm test
```

[测试报告](./test/TEST_REPORT.md)记录自动化、打包和隔离 DSH Web 验证的结果与限制。
