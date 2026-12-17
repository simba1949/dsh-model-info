# dsh-model-info

DeepSeek Harness 的模型选择与信息展示插件。按供应商浏览模型，在输入框查看当前模型、推理等级和团队协作状态。

![模型标签与团队协作状态](./deepseek-max.png)

## 功能

- **模型目录**：左栏选择供应商，右栏选择模型。支持全局搜索和供应商内搜索；窄窗口使用两页导航。
- **模型标签**：显示供应商、原生徽标、模型名和推理等级。仅显示模型提供的日期元数据。
- **推理等级**：优先使用调用方指定且模型支持的等级。切换模型时，未指定等级则继承当前等级并按目标能力降级；没有旧等级时选最低可用档。未声明可选等级时显示 `Default`。
- **团队状态**：图标显示智能体团队协作是否开启。

## 安装

先启动一次 Harness Desktop 以初始化 profile，然后完全退出 Desktop。安装 GitHub 版本：

```powershell
dsh plugin --profile desktop add git+https://github.com/simba1949/dsh-model-info.git
```

重新打开 Desktop，在「插件」页确认 `dsh-model-info` 已启用。

安装本地源码时，在退出 Desktop 后运行：

```powershell
dsh plugin --profile desktop add "link:<本地项目绝对路径>"
```

卸载：

```powershell
dsh plugin --profile desktop remove dsh-model-info
```

## 使用

1. 打开输入框底部的模型菜单，选择「模型」。
2. 在供应商目录中浏览，或使用搜索框查找模型。
3. 打开「推理等级」选择模型支持的等级。选择失败时会显示提示，原选择保留。

查看历史会话不会修改模型选择。原生 `/model` 可能传入目标模型的默认等级；插件将传入且支持的等级视为显式选择。插件的模型目录不传等级，因此按上述继承规则处理。

## 兼容与排查

- 模型和等级以 Harness 会话目录为准。宿主拒绝继承的等级时，插件依次尝试更低档，最后使用适配器默认值。
- 若菜单无法识别宿主结构，插件保留原生入口。更新 Harness 后需复核菜单与插槽兼容性。
- 若发送后等级变为 Low，检查其他插件是否锁定等级。例如 `dsh-infinite-gen-n` 支持通过 `GEN4_EFFORT=auto` 关闭等级锁定；该变量须在 Desktop 宿主启动时可用。

## 开发与验证

源码使用 Harness 的模型标签、菜单选项和详情面板插槽。修改后可用以下命令进行语法检查和单元测试：

```powershell
npm run check
npm test
```

[测试报告](./test/TEST_REPORT.md)记录历史验证范围与限制。[协作规则](./AGENTS.md)说明编码、提交和版本标签约定。
