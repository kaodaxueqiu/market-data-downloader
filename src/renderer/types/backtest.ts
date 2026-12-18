// Python 因子执行元信息
export interface FactorCodeMeta {
  entrypoint: 'calculate_factor' | 'factor'
  allow_pandas: boolean
  result_mode: 'dataframe' | 'series'
  factor_aggregation: 'mean' | 'last' | 'sum'
  requires: string[]
  isolation?: boolean
}

// 中间统计表物化配置（retention 已废弃）
export interface IntermediateTableConfig {
  workspace_db?: string
}

// 计算选项
export interface CalcOptions {
  calc_ic?: boolean
  calc_rank_ic?: boolean
  calc_layer_return?: boolean
  calc_turnover?: boolean
  calc_drawdown?: boolean
  warmup_days?: number | null
  memory_limit_mb?: number | null
}

// 数据源项
export interface DataSourceItem {
  name: string
  database: string
  table: string
  fields?: string[] | null
  date_field: string
  code_field: string
  field_mappings?: Record<string, string>
  time_field?: string
  time_start?: string
  time_end?: string
  mode?: 'normal' | 'intraday'
  auto_fields?: boolean
  role?: 'load' | 'intermediate_only'
}

// 回测提交请求
export interface BacktestSubmitRequest {
  task_name: string
  factor_expression?: string
  factor_code?: string
  factor_code_meta?: FactorCodeMeta
  expression_type: 'expr' | 'py_code' | 'py_file'
  intermediate_table_code?: string
  intermediate_table_config?: IntermediateTableConfig
  start_date: string
  end_date: string
  data_sources: DataSourceItem[]
  universe: any
  backtest_params: any
  calc_options?: CalcOptions
  streaming_window_days?: number                          // 流式窗口天数（顶层，非 calc_options），1~1500 交易日，缺省引擎按 60
  research_mode?: 'research' | 'admission' | 'upgrade'
  admission_pool?: string                                 // 审核池，缺省 zz1000
  upgrade_target_factor_id?: string                       // 升级模式必填：目标已入库因子
  upgrade_base_version?: number                           // 升级模式可选：乐观锁基准版本
  walk_forward?: any
  risk_neutralization?: any
  parameter_scan?: any
  udfs?: any[]
}

// 中间统计表元数据（列表页用，对齐后端 data.tables[].meta + 顶层字段）
export interface IntermediateTableMeta {
  table_name: string
  fingerprint: string
  user_name: string | null
  source_tables: string[]
  ttl_strategy: 'permanent' | 'clickhouse_ttl' | 'metadata_driven'
  ttl_raw: string | null
  ttl_deadline: string | null
  updated_at: string
  // 顶层字段（data.tables[] 上，非 meta）
  full_name?: string
  engine?: string
  size?: string
  total_rows?: number
}

// 中间统计表新建请求
export interface IntermediateTableCreateRequest {
  mode: 'python' | 'ddl'
  code?: string           // Python 模式：后端 create 端点期望的字段名
  py_code?: string        // 兼容旧字段（未使用）
  ddl?: string            // DDL 模式：完整 CREATE TABLE 语句
  table_name?: string     // DDL 模式必填，Python 模式不传
  ttl?: string            // "permanent" / "30d" / "24h" 等
}

// 因子表达式类型
export type ExpressionType = 'expr' | 'py_file' | 'py_code'

// ===== 引擎 v0.29.0 费前/费后双轨（全部为可选，用 != null 判断存在性） =====
// factor_results[i] 顶层新增 3 个费前标量（全区间口径，不分 period / 不分年度）
export interface FactorGrossScalars {
  gross_annual_return?: number | null        // 费前年化（考核组，零费率账本）
  gross_annual_excess_return?: number | null // 费前年化超额（无基准/零费率时为 null）
  cost_drag_annual?: number | null           // 年化费用拖累（恒负）
}

// summary.excess_nav_curves[i] 新增费前净值/超额（考核组口径，已对齐 daily_metrics 日期）
export interface ExcessNavCurveGross {
  dates?: string[]
  strategy_nav?: number[]
  benchmark_nav?: number[]
  excess_nav?: number[]
  gross_strategy_nav?: number[] | null   // 费前策略净值
  gross_excess_nav?: number[] | null     // 费前超额相对净值
}

// 详细报告逐组费前数据（report_v03.report.layers[i].groups[j]）
export interface GroupGrossFields {
  gross_nav?: number[] | null               // 费前净值
  gross_excess_nav_series?: number[] | null // 费前超额相对净值
  fees?: number[] | null                    // 逐日手续费（本期不展示）
  gross_metrics?: {
    interval_return?: number | null
    ann_return?: number | null
    interval_excess_return?: number | null
    ann_excess_return?: number | null
    excess_sharpe?: number | null
    max_drawdown?: number | null
    excess_max_drawdown?: number | null
    cost_drag_annual?: number | null
  } | null
}

// 回测结果 Summary（补充 v0.20.0 新增字段）
export interface BacktestSummary {
  factor_snapshot_test?: {
    status: 'pass' | 'lookahead_suspected' | 'skipped'
    method?: string
    total_jump_cells?: number
    max_abs_diff?: number
    cutoffs?: Array<{
      cutoff_date: string
      jump_cells: number
      jump_ratio: number
      examples: Array<{
        trade_date: string
        stock_code: string
        full_value: number
        as_of_value: number
        abs_diff: number
      }>
    }>
  }
  headline_metric_basis?: {
    cost_aware?: boolean
    basis?: string
    annualization?: string
  }
  neutralization?: {
    risk_factors?: string[]
    pearson?: any[]
    neutralized_ic_pages?: any[]
    original_portfolio?: any[]
    residual_portfolio?: any[]
  }
  generalization?: {
    status: string
    findings?: Array<{ code: string; severity: string; message: string }>
  }
}

// ---- 我的因子相关性（引擎 v0.44.0，POST /api/v1/audit/my-factor-collinearity）----
export interface MyFactorCorrMatch {
  source_factor_id: string
  factor_label: string
  hist_task_id: string
  hist_date_from: string
  hist_date_to: string
  n_overlap: number
  pearson_corr: number | null
  abs_pearson_corr: number | null
}

export interface MyFactorCorrSkipped {
  source_factor_id?: string
  hist_task_id?: string
  n_overlap?: number        // no_hist_values 时缺失
  reason: string            // empty_current_values | no_my_factor_history | insufficient_overlap | no_hist_values
}

export interface MyFactorCorrResp {
  status: 'ok' | 'skipped'
  current_task_id: string
  my_factor_count: number
  compared: number
  skipped: MyFactorCorrSkipped[]
  matches: MyFactorCorrMatch[]
  max_abs_corr: number | null
  top_k: number
  min_overlap: number
  method: string
  error: string | null
}

// ---- 中间统计表字段泄露检测（引擎 v0.44.0，挂在 create 响应上）----
export interface LeakageFieldReport {
  field: string
  horizon: number
  pearson: number | null
  daily_rank_ic: number | null
  suspicious: boolean
  reason: string
}

export interface LeakageCheckReport {
  table_name: string
  n_rows: number
  n_fields: number
  reports: LeakageFieldReport[]
  suspicious_count: number
}

export interface IntermediateCreateResp {
  table_name: string
  fingerprint: string
  reused: boolean
  workspace_db: string
  leakage?: LeakageCheckReport
  leakage_check_error?: string
}

// ---- 已入库因子管理（v2.9.3：替换已下线，改为版本化升级）----
export interface AdmittedFactorMetrics {
  excess_sharpe?: number | null
  excess_annual_return?: number | null
  turnover_annual?: number | null
  rank_ic_mean?: number | null
  ic_mean?: number | null
}

export interface AdmittedFactor {
  factor_id: string
  factor_name: string
  owner_id: string
  admitted_task_id: string
  admitted_at?: string
  date_from?: string
  date_to?: string
  row_count?: number
  stock_count?: number
  metrics?: AdmittedFactorMetrics
  owner_source?: 'values_owner' | 'backtest_task' | string
  pool: string
  current_version?: number
  version_count?: number
  status?: 'active' | 'superseded' | 'failed'
  /** 入库档位 1~4（1 最高档）；未通过 / 旧结构因子为 null */
  tier?: number | null
}

export interface AdmittedFactorListResponse {
  status: string
  factor_count: number
  threshold: number
  factors: AdmittedFactor[]
  admission_pool?: string
}

// 已入库因子版本（detail.versions[]）
export interface AdmittedFactorVersion {
  version: number
  parent_version?: number | null
  task_id: string
  owner_id: string
  decision: string
  status: 'active' | 'superseded' | 'failed'
  /** 该版本入库时的审核档位 1~4；历史补齐版本 / 已删除版本为 null */
  tier?: number | null
  config_version?: string
  upgrade_of_task_id?: string | null
  metrics?: AdmittedFactorMetrics
  admitted_at?: string
  superseded_at?: string | null
}

// 生命周期事件（detail.events[]）
export interface AdmittedFactorEvent {
  event: 'admitted' | 'upgraded' | 'upgrade_rejected' | 'upgrade_failed' | string
  version?: number
  from_version?: number | null
  to_version?: number | null
  task_id?: string
  owner_id?: string
  config_version?: string
  detail?: Record<string, any>
  created_at: string
}

// 升级报告（summary.upgrade_report）
export interface UpgradeReport {
  status: 'upgraded' | 'rejected'
  target_factor_id: string
  base_version: number
  base_task_id?: string
  new_version?: number
  decision: string
  reason?: string | null
  threshold?: number
  correlation_scope?: string
  excluded_target_family?: boolean
}
