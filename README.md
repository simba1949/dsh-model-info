# dsh-model-info

![DeepSeek Max 模型标签与团队协作图标](./deepseek-max.png)

DeepSeek Harness 模型选择、标签与推理等级插件，版本 `0.0.3`。

- 输入框显示供应商、原生徽标、模型名、可用日期和推理等级，末尾显示团队协作状态图标。
- 打开模型菜单后，左栏选择供应商，右栏选择模型。顶部搜索全部供应商和模型，右栏搜索当前供应商的模型。窄窗口使用两页导航。
- 常规模型入口由双栏选择器替换。首次没有有效模型，或宿主菜单结构无法识别时，保留原生选择器。
- 推理等级仅显示模型目录声明的原始 ID。未声明可选等级时显示 `Default`，由适配器决定请求行为。关闭等级隐藏。
- 主动切换模型时，若会话未设置等级，选择目标模型目录中最低的可用等级。打开或查看会话不会修改选择；未设置时显示适配器默认值或 `Default`。
- 切换模型时优先保留调用方指定且目标模型支持的等级。未指定或不支持时，继承当前等级并降至目标可用档；无旧等级时选最低可用档。宿主拒绝继承的等级时依次尝试更低档，最后使用适配器默认值。显式选择被拒绝时保留原选择。
- 原生 `/model` 可能传入目标模型的默认等级。插件将传入且支持的等级视为显式选择；插件自己的模型选择器不传等级，因此会继承旧等级。
- 插件不保存额外的会话偏好。等级选择提交给 Harness，界面跟随其当前状态。

## 推理等级发送后变为 Low

若同时启用 `dsh-infinite-gen-n`，其 2.3.2 版本的 `cot-guard.js` 默认会在步骤开始时将等级写为 Low。检查该插件的等级锁定配置。

可使用该插件提供的 `GEN4_EFFORT=auto` 环境变量关闭等级锁定；需确保 Desktop 的宿主进程启动时能读取该变量。预算下限仍由该插件控制。

## 安装

从 [GitHub 仓库](https://github.com/simba1949/dsh-model-info) 安装。使用命令前先退出 Desktop，完成后重新打开。

```powershell
dsh plugin --profile desktop add git+https://github.com/simba1949/dsh-model-info.git
```

在「插件」页确认 `dsh-model-info` 已启用。卸载命令如下。

```powershell
dsh plugin --profile desktop remove dsh-model-info
```

如需安装尚未发布的本地版本，退出 Desktop 后执行：

```powershell
dsh plugin --profile desktop add "link:<本地项目绝对路径>"
```

## 实现边界

- 标签通过 `conversation.input.model.label` 增强。模型选择器和推理菜单通过 `conversation.input.model.options` 和 `conversation.input.model.pane` 提供。替代入口挂载并识别原生行后才隐藏原生行，禁用插件时恢复。
- 搜索结果显示供应商名称，以供应商 ID 和模型 ID 共同识别同名模型。搜索框按 Enter 选择首个匹配项；方向键可移至列表。
- 模型信息与推理状态来自会话目录。原生徽标取自 `model.badge`，日期只读取真实日期元数据。
- 团队状态来自 `agentTeam.enabled` 投影。亮蓝表示开启，暗灰表示关闭。
- 插件包装会话目录的 `select` 方法，并在禁用时恢复。原生菜单结构或目录接口变化后需要复核兼容性。

## 测试

```powershell
npm run check
npm test
```

测试文件保留在 `test/`。[测试报告](./test/TEST_REPORT.md)记录历史结果和限制。上方图片为界面示例。
