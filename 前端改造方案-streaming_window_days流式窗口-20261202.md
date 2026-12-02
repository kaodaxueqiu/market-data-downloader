# 前端改造方案：新增 `streaming_window_days`（流式窗口天数）配置

> 对接版本：回测引擎 v0.63.4 / 网关已上线透传（2026-12-02）
> 目标：在回测任务配置中新增"流式窗口天数"数字输入，提交时写入 payload **顶层** `streaming_window_days`。
> 范围：本仓库（market-data-downloader，Electron+Vue3+TS）。共涉及 **2 个提交入口 + 1 个详情回显 + 1 个类型定义**。

---

## 0. 一句话需求

分钟级/秒级（非日频）表 + 表达式/pycode 因子时，引擎走流式分片计算，需要一个"滚动窗口上界"。**前端必须新增独立组件、放在 payload 顶层、不能和"预热天数"复用同一个框。** 网关侧已完成字段透传（不传则不下传，引擎默认 60）。

| 项 | 值 |
|---|---|
| 字段名 | `streaming_window_days` |
| 位置 | payload **顶层**（与 `calc_options` / `backtest_params` 同级） |
| 类型 | 整数 |
| 单位 | **交易日**（不是自然日） |
| 默认 | 60（留空则不传，由引擎兜底 60） |
| 范围 | `[1, 1500]`，超出网关返回 400 |
| 生效条件 | 仅输入含非日频表且因子为表达式/pycode；日频全量路径忽略 |

---

**显示策略（已定）：常显输入框，不做条件禁用。**
字段仅在"非日频表 + 表达式/pycode"时生效，日频路径引擎直接忽略、填了无副作用。但"是否非日频"前端无法可靠预判（引擎靠数据探测都会漏判/误判，见对接文档第 7 节），条件禁用既复杂又容易把本该填的场景灰掉。因此常显 + 提示文案，让用户自行判断，与现有"预热天数"组件做法一致。

---

## 1. ⚠️ 最常见的坑（必读）

`streaming_window_days` 必须放在 **payload 顶层**。

**不要**：
- ❌ 放进 `calc_options`（那是 `warmup_days` 的位置）
- ❌ 放进 `backtest_params`
- ❌ 放进 `factor_code_meta`（旧文档错误写法）

后端 `serde` 只读顶层，放错位置会被**静默忽略**，表现就是"配了但没生效"，且不报错，极难排查。提交前务必确认 payload JSON 里该字段与 `task_name`、`calc_options` 同层。

---

## 2. 改动清单

### 2.1 类型定义 — `src/renderer/types/backtest.ts`

在 `BacktestSubmitRequest`（L45）顶层字段区新增：

```ts
export interface BacktestSubmitRequest {
  task_name: string
  // ...原有字段...
  backtest_params: any
  calc_options?: CalcOptions
  streaming_window_days?: number      // ← 新增：流式窗口天数，顶层，1~1500，缺省由引擎按 60 处理
  research_mode?: 'research' | 'admission' | 'upgrade'
  // ...其余...
}
```

> 注意：`CalcOptions`（L17）里**不要**加这个字段。它在顶层，不在 calc_options 内。

---

### 2.2 提交入口 A — `src/renderer/views/FactorLibrary/Backtest/SubmitContent.vue`（独立回测页）

**① 响应式变量**（参照 `warmupDays` L1326）新增：

```ts
// 流式窗口天数（非日频表分片预热上界，留空则引擎按 60）
const streamingWindowDays = ref<number | null>(null)
```

**② 输入组件**（参照"预热天数"行 L846-848，放在"分析指标"区，紧邻预热天数下方）：

```vue
<div class="warmup-option" style="margin-top: 12px;">
  <span style="margin-right: 8px;">流式窗口天数</span>
  <el-input-number
    v-model="streamingWindowDays"
    :min="1"
    :max="1500"
    :step="10"
    controls-position="right"
    placeholder="默认 60"
    style="width: 160px;"
  />
  <span class="warmup-tip">仅分钟级/非日频数据需要，填因子实际最大滚动窗口（交易日）</span>
</div>
```

**③ payload 组装**（关键：在 `calc_options` 同级、顶层加，参照 L2392-2400）：

```ts
}))   // 注意这里是 Object.assign / 对象字面量的顶层
```

在顶层对象（与 `backtest_params`、`calc_options` 同层）追加：

```ts
        calc_options: {
          // ...原有...
          warmup_days: warmupDays.value || undefined,
          memory_limit_mb: memoryLimitMb.value || undefined
        },
        streaming_window_days: streamingWindowDays.value || undefined,  // ← 新增，顶层
```

> `|| undefined` 保证留空时该键不会带值下发（引擎走默认 60），与现有 `warmup_days` 处理风格一致。

> 注：经工程师核验，本页**没有重置/清空表单逻辑**，无需额外处理重置。

---

### 2.3 提交入口 B — `src/renderer/views/FactorLibrary/MyFactors.vue`（我的因子内提交）

该页用 `advancedOptions` 对象收集高级选项。

**① 在 `advancedOptions` 定义**（参照 L4405 `warmupDays: null`）新增：

```ts
const advancedOptions = reactive({
  // ...原有...
  warmupDays: null as number | null,
  streamingWindowDays: null as number | null,   // ← 新增
})
```

**② 输入组件**（参照预热天数 L1492，放在其下方）：

```vue
<el-form-item label="流式窗口天数">
  <el-input-number
    v-model="advancedOptions.streamingWindowDays"
    :min="1"
    :max="1500"
    :step="10"
    controls-position="right"
    placeholder="默认 60"
    style="width: 220px;"
  />
  <div class="form-tip">仅分钟级/非日频数据需要（交易日），留空由引擎按 60 处理</div>
</el-form-item>
```

**③ payload 组装**（关键：`data.calc_options` 在 L4908，但 `streaming_window_days` 要加到 `data` **顶层**，不是 calc_options 内）：

```ts
    // calc_options（内存预算 / 预热天数，各自留空则不传该字段）
    if (advancedOptions.memoryLimitMb || advancedOptions.warmupDays) {
      data.calc_options = {
        ...(advancedOptions.memoryLimitMb ? { memory_limit_mb: advancedOptions.memoryLimitMb } : {}),
        ...(advancedOptions.warmupDays ? { warmup_days: advancedOptions.warmupDays } : {})
      }
    }

    // 流式窗口天数（顶层字段，独立于 calc_options）
    if (advancedOptions.streamingWindowDays) {
      data.streaming_window_days = advancedOptions.streamingWindowDays
    }
```

**④ 重置**（参照 L4766 `advancedOptions.warmupDays = null`）新增：

```ts
  advancedOptions.streamingWindowDays = null
```

---

### 2.4 详情回显 — `src/renderer/views/FactorLibrary/Backtest/TasksContent.vue`

**① 「高级选项」区渲染条件（关键，必改，否则回显不出现）**

`TasksContent.vue` L704-714 的 `hasAdvancedConfig` 目前只检查 4 项（`memory_limit_mb` / `warmup_days` / `parameter_scan` / `udfs`）。若某任务**只填了流式窗口**，整块"高级选项"不渲染，新回显项根本不会出现。必须补上 `cfg.streaming_window_days`：

```ts
const hasAdvancedConfig = computed(() => {
  const cfg = taskDetail.value?.task_config
  if (!cfg) return false
  return !!(
    cfg.calc_options?.memory_limit_mb ||
    cfg.calc_options?.warmup_days ||
    cfg.streaming_window_days ||        // ← 新增（顶层字段）
    cfg.parameter_scan ||
    cfg.udfs?.length
  )
})
```

**② 回显项**（读顶层字段，非 calc_options）：

```vue
<el-descriptions-item label="流式窗口天数" v-if="taskDetail.task_config?.streaming_window_days">
  {{ taskDetail.task_config.streaming_window_days }}
</el-descriptions-item>
```

> 注：经工程师核验，本页**没有"复制为新任务/编辑回填"功能**，L709 是 `hasAdvancedConfig` 计算属性、非回填，无需做回填处理。

---

## 3. 验收清单（对照文档第 8 节）

- [ ] 前端组件：标题"流式窗口天数"，min=1、max=1500、step=10、placeholder="默认 60"、可留空
- [ ] 与"预热天数"是**两个独立输入框**（不能复用）
- [ ] 提交 payload 中 `streaming_window_days` 位于**顶层**（F12 Network 看请求体确认，与 `task_name`/`calc_options` 同层）
- [ ] 留空时：请求体不含该键（或为 undefined 被序列化省略）；提交能成功，分钟级任务正常跑（引擎默认 60）
- [ ] （后端校验，仅 DevTools 手测）把值改成 `0` 或 `2000` 提交：网关返回 400，现有 catch 已会展示网关 error，**前端无需额外加代码**；`min=1` 的输入框在 UI 上构造不出这两个值
- [ ] 任务详情页能看到"流式窗口天数"值；**尤其测一个"只填流式窗口、不填预热/内存"的任务**，确认"高级选项"块正常渲染（验证 `hasAdvancedConfig` 已补 `streaming_window_days`）
- [ ] 两个入口（独立回测页 + 我的因子内提交）都改了，行为一致
- [ ] 我的因子页（MyFactors）重置/清空表单时该值归 null（独立回测页 SubmitContent 无重置逻辑，跳过）

---

## 4. 提示文案建议（给用户看）

> **流式窗口天数**：当数据源含分钟级/非日频表时，引擎按时间分片流式计算，每片需前一段数据预热以保证滚动算子结果正确。此处填**因子实际用到的最大滚动窗口（交易日）**，默认 60、范围 1~1500。日频全量回测可留空。填小了不会算错（引擎抽样校验不过会自动回退全量重算），只是失去流式加速。

---

## 5. 后端已就绪（前端无需关心，仅供联调参考）

- 网关 `SubmitTaskRequest` 顶层已加 `streaming_window_days *int`，`omitempty` 透传、不补默认值。
- 网关提交时校验 `[1,1500]`，越界 400。
- 引擎 v0.63.4：字段缺失按 60 交易日处理；显式传入则校验范围；流式路径有 30 只股票抽样全量重算比对，声明值偏小会检出并自动回退，不会出错误结果。

联调环境网关：内网 `http://192.168.20.10:8080`，公网 `http://61.151.241.233:8080`（跨网段用公网）。
