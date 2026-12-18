<template>
  <div class="admitted-factors-page">
    <div class="page-header">
      <div>
        <h2>已入库因子</h2>
        <p>展示所有研究员的已入库因子（按授权范围过滤）</p>
      </div>
      <el-button :icon="Refresh" :loading="loading" @click="loadData">刷新</el-button>
    </div>

    <el-alert
      v-if="loadError"
      class="load-error"
      type="error"
      :title="loadError"
      :closable="false"
      show-icon
    />

    <div class="card main-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="已入库因子" name="factors">
          <div class="toolbar">
            <div class="toolbar-left">
              <el-select v-model="admissionPool" style="width: 180px" @change="loadData">
                <el-option
                  v-for="pool in poolOptions"
                  :key="pool.value"
                  :label="pool.label"
                  :value="pool.value"
                />
              </el-select>
              <el-select v-model="ownerFilter" clearable placeholder="全部研究员" style="width: 160px">
                <el-option v-for="o in ownerOptions" :key="o" :label="o" :value="o" />
              </el-select>
              <el-input
                v-model="keyword"
                clearable
                :prefix-icon="Search"
                placeholder="搜索因子名称或 ID"
                class="search-input"
              />
              <span class="muted">共 {{ filteredFactors.length }} 个</span>
            </div>
            <div class="toolbar-right">
              <el-popover placement="bottom-end" width="200" trigger="click">
                <template #reference>
                  <el-button :icon="Setting">列设置</el-button>
                </template>
                <div class="column-settings">
                  <div style="font-weight: 600; margin-bottom: 8px;">显示列</div>
                  <el-checkbox-group v-model="visibleColumns">
                    <div v-for="col in allColumns" :key="col.prop">
                      <el-checkbox :label="col.prop">{{ col.label }}</el-checkbox>
                    </div>
                  </el-checkbox-group>
                </div>
              </el-popover>
            </div>
          </div>
          <div class="table-wrap">
            <el-table v-loading="loading" :data="pagedFactors" stripe size="small" height="100%">
            <el-table-column v-if="isVisible('factor_name')" label="名称 / ID" min-width="190" fixed="left">
              <template #default="{ row }">
                <div class="factor-name">{{ row.factor_name }}</div>
                <div class="factor-id">{{ row.factor_id }}</div>
              </template>
            </el-table-column>
            <el-table-column v-if="isVisible('owner')" label="研究员" min-width="120">
              <template #default="{ row }">{{ row.owner_id || '-' }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('pool')" label="池" min-width="110">
              <template #default="{ row }">
                <el-tag size="small" type="info" effect="plain">{{ poolLabel(row.pool) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="isVisible('version')" label="版本" min-width="100">
              <template #default="{ row }">
                <div>v{{ row.current_version ?? '-' }}</div>
                <div v-if="row.version_count" class="factor-id">历史 {{ row.version_count }} 版</div>
              </template>
            </el-table-column>
            <el-table-column v-if="isVisible('status')" label="状态" min-width="90">
              <template #default="{ row }">
                <el-tag v-if="row.status === 'superseded'" size="small" type="info">已升级</el-tag>
                <el-tag v-else-if="row.status === 'failed'" size="small" type="danger">失败</el-tag>
                <el-tag v-else size="small" type="success">生效中</el-tag>
              </template>
            </el-table-column>
            <el-table-column v-if="isVisible('admitted_at')" label="入库时间" min-width="150">
              <template #default="{ row }">{{ formatDate(row.admitted_at) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('date_range')" label="覆盖区间" min-width="180">
              <template #default="{ row }">{{ row.date_from || '-' }} 至 {{ row.date_to || '-' }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('tier')" label="档位" width="90" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.tier != null" size="small" :type="tierTagType(row.tier)">
                  第 {{ row.tier }} 档
                </el-tag>
                <span v-else class="muted">—</span>
              </template>
            </el-table-column>
            <el-table-column v-if="isVisible('row_count')" label="行数" min-width="100" align="right">
              <template #default="{ row }">{{ formatInteger(row.row_count) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('stock_count')" label="股票数" min-width="90" align="right">
              <template #default="{ row }">{{ formatInteger(row.stock_count) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('excess_sharpe')" label="超额夏普" min-width="100" align="right">
              <template #default="{ row }">{{ formatNumber(row.metrics?.excess_sharpe) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('excess_annual_return')" label="年化超额" min-width="100" align="right">
              <template #default="{ row }">{{ formatPercent(row.metrics?.excess_annual_return) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('turnover_annual')" label="年化换手" min-width="100" align="right">
              <template #default="{ row }">{{ formatNumber(row.metrics?.turnover_annual) }}</template>
            </el-table-column>
            <el-table-column v-if="isVisible('operation')" label="操作" width="160" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openDetail(row.factor_id)">详情</el-button>
                <el-button v-if="canViewBacktestTasks()" link type="primary" @click="viewResult(row.admitted_task_id)">查看回测结果</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty :description="keyword ? '没有匹配的因子' : '当前可见范围内暂无已入库因子'" :image-size="80" />
            </template>
          </el-table>
          </div>
          <div class="pagination-wrapper" v-if="filteredFactors.length > 0">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.page_size"
              :total="filteredFactors.length"
              :page-sizes="[20, 50, 100]"
              layout="total, sizes, prev, pager, next"
              background
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <el-drawer v-model="detailVisible" title="因子详情" size="680px">
      <div v-loading="detailLoading" class="detail-body">
        <el-alert v-if="detailError" type="error" :title="detailError" :closable="false" show-icon />
        <template v-if="detail">
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="因子名称">{{ detail.factor_name }}</el-descriptions-item>
            <el-descriptions-item label="因子 ID">{{ detail.factor_id }}</el-descriptions-item>
            <el-descriptions-item label="所属研究员">{{ detail.owner_id }}</el-descriptions-item>
            <el-descriptions-item label="审核池">{{ poolLabel(detail.pool) }}</el-descriptions-item>
            <el-descriptions-item label="档位">
              <el-tag v-if="detail.tier != null" size="small" :type="tierTagType(detail.tier)">第 {{ detail.tier }} 档</el-tag>
              <span v-else>—</span>
            </el-descriptions-item>
            <el-descriptions-item label="当前版本">v{{ detail.current_version ?? '-' }}（历史 {{ detail.version_count ?? '-' }} 版）</el-descriptions-item>
            <el-descriptions-item label="owner_source">{{ detail.owner_source || '-' }}</el-descriptions-item>
            <el-descriptions-item label="入库任务 ID">{{ detail.admitted_task_id }}</el-descriptions-item>
            <el-descriptions-item label="入库时间">{{ formatDate(detail.admitted_at) }}</el-descriptions-item>
            <el-descriptions-item label="开始日期">{{ detail.date_from || '-' }}</el-descriptions-item>
            <el-descriptions-item label="结束日期">{{ detail.date_to || '-' }}</el-descriptions-item>
            <el-descriptions-item label="行数">{{ formatInteger(detail.row_count) }}</el-descriptions-item>
            <el-descriptions-item label="股票数">{{ formatInteger(detail.stock_count) }}</el-descriptions-item>
            <el-descriptions-item label="超额夏普">{{ formatNumber(detail.metrics?.excess_sharpe) }}</el-descriptions-item>
            <el-descriptions-item label="年化超额">{{ formatPercent(detail.metrics?.excess_annual_return) }}</el-descriptions-item>
            <el-descriptions-item label="年化换手">{{ formatNumber(detail.metrics?.turnover_annual) }}</el-descriptions-item>
            <el-descriptions-item label="RankIC 均值">{{ formatNumber(detail.metrics?.rank_ic_mean) }}</el-descriptions-item>
            <el-descriptions-item label="IC 均值">{{ formatNumber(detail.metrics?.ic_mean) }}</el-descriptions-item>
          </el-descriptions>

          <el-collapse v-if="detailVersions.length || detailEvents.length" class="detail-collapse">
            <el-collapse-item v-if="detailVersions.length" :title="`版本时间线（${detailVersions.length}）`" name="versions">
              <el-timeline>
                <el-timeline-item
                  v-for="ver in detailVersions"
                  :key="ver.version"
                  :type="ver.status === 'active' ? 'success' : 'info'"
                  :timestamp="formatDate(ver.admitted_at)"
                >
                  <div class="timeline-title">
                    <strong>v{{ ver.version }}</strong>
                    <el-tag v-if="ver.status === 'active'" size="small" type="success">生效中</el-tag>
                    <el-tag v-else-if="ver.status === 'superseded'" size="small" type="info">已升级</el-tag>
                    <el-tag v-else size="small" type="danger">失败</el-tag>
                    <el-tag v-if="ver.tier != null" size="small" :type="tierTagType(ver.tier)">第 {{ ver.tier }} 档</el-tag>
                    <span v-if="ver.parent_version != null" class="muted">由 v{{ ver.parent_version }} 升级</span>
                    <span v-if="ver.owner_id" class="muted">· 由 {{ ver.owner_id }} 提交</span>
                  </div>
                  <div class="timeline-meta">
                    判定 {{ ver.decision }} · 配置 {{ ver.config_version || '-' }}
                    <el-button
                      v-if="canViewBacktestTasks()"
                      link
                      type="primary"
                      size="small"
                      @click="viewResult(ver.task_id)"
                    >任务 {{ ver.task_id }}</el-button>
                    <span v-else>· 任务 {{ ver.task_id }}</span>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </el-collapse-item>
            <el-collapse-item v-if="detailEvents.length" :title="`事件时间线（${detailEvents.length}）`" name="events">
              <el-timeline>
                <el-timeline-item
                  v-for="(evt, idx) in detailEvents"
                  :key="idx"
                  :timestamp="formatDate(evt.created_at)"
                >
                  <div class="timeline-title">
                    <strong>{{ eventLabel(evt.event) }}</strong>
                    <span v-if="evt.from_version != null || evt.to_version != null" class="muted">
                      v{{ evt.from_version ?? '-' }} → v{{ evt.to_version ?? '-' }}
                    </span>
                  </div>
                  <div v-if="evt.task_id" class="timeline-meta">任务 {{ evt.task_id }}</div>
                  <div v-if="evt.detail?.reject_reasons?.length" class="timeline-meta">
                    <div v-for="(reason, ridx) in evt.detail.reject_reasons" :key="ridx" class="reject-reason">- {{ reason }}</div>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </el-collapse-item>
          </el-collapse>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh, Search, Setting } from '@element-plus/icons-vue'
import { fetchAdmissionPools, DEFAULT_POOL, DEFAULT_POOL_OPTIONS } from '@/utils/admissionPools'
import type {
  AdmittedFactorListResponse,
  AdmittedFactor,
  AdmittedFactorVersion,
  AdmittedFactorEvent
} from '@/types/backtest'

const router = useRouter()
const loading = ref(false)
const loadError = ref('')
const factors = ref<AdmittedFactor[]>([])
const keyword = ref('')
const ownerFilter = ref('')
const activeTab = ref('factors')

const detailVisible = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detail = ref<AdmittedFactor | null>(null)
const detailVersions = ref<AdmittedFactorVersion[]>([])
const detailEvents = ref<AdmittedFactorEvent[]>([])

// 菜单权限（从 App.vue 注入）
const menuPermissions = inject<{ value: string[] }>('menuPermissions', { value: [] })
const canViewBacktestTasks = () =>
  menuPermissions.value.length === 0 || menuPermissions.value.includes('backtest_tasks')

// ---- 审核池 ----
const admissionPool = ref(DEFAULT_POOL)
const poolOptions = ref([...DEFAULT_POOL_OPTIONS])

const poolLabel = (pool?: string) => {
  if (!pool) return DEFAULT_POOL
  const found = poolOptions.value.find(p => p.value === pool)
  return found ? found.label : pool
}

const loadPoolOptions = async () => {
  const { pools } = await fetchAdmissionPools()
  poolOptions.value = pools
  if (!pools.some(p => p.value === admissionPool.value)) {
    admissionPool.value = pools[0].value
  }
}

// 列设置（与研究结果页一致，localStorage 持久化）
const allColumns = [
  { prop: 'factor_name', label: '名称 / ID' },
  { prop: 'owner', label: '研究员' },
  { prop: 'pool', label: '池' },
  { prop: 'version', label: '版本' },
  { prop: 'status', label: '状态' },
  { prop: 'admitted_at', label: '入库时间' },
  { prop: 'date_range', label: '覆盖区间' },
  { prop: 'tier', label: '档位' },
  { prop: 'row_count', label: '行数' },
  { prop: 'stock_count', label: '股票数' },
  { prop: 'excess_sharpe', label: '超额夏普' },
  { prop: 'excess_annual_return', label: '年化超额' },
  { prop: 'turnover_annual', label: '年化换手' },
  { prop: 'operation', label: '操作' }
]
const visibleColumns = ref<string[]>(
  (() => {
    const defaultProps = allColumns.map(c => c.prop)
    const stored = localStorage.getItem('admitted_factors_all_cols')
    if (!stored) return defaultProps
    try {
      const saved: string[] = JSON.parse(stored)
      if (saved.includes('tier')) return saved
      // 旧缓存里没有 tier（该列是后加的）：补进可见列并立刻回写，之后用户的取消勾选才能持久生效
      const merged = [...saved, 'tier']
      localStorage.setItem('admitted_factors_all_cols', JSON.stringify(merged))
      return merged
    } catch {
      return defaultProps
    }
  })()
)
watch(visibleColumns, (val) => {
  localStorage.setItem('admitted_factors_all_cols', JSON.stringify(val))
})
const isVisible = (prop: string) => visibleColumns.value.includes(prop)

// 研究员下拉（按已加载数据去重，纯前端过滤，不传后端）
const ownerOptions = computed(() =>
  Array.from(new Set(factors.value.map(f => f.owner_id).filter(Boolean))).sort()
)

const filteredFactors = computed(() => {
  const search = keyword.value.trim().toLowerCase()
  return factors.value.filter(factor => {
    if (ownerFilter.value && factor.owner_id !== ownerFilter.value) return false
    if (!search) return true
    return factor.factor_name.toLowerCase().includes(search) || factor.factor_id.toLowerCase().includes(search)
  })
})

// 分页（纯前端分页）
const pagination = ref({ page: 1, page_size: 20 })

const pagedFactors = computed(() => {
  const start = (pagination.value.page - 1) * pagination.value.page_size
  return filteredFactors.value.slice(start, start + pagination.value.page_size)
})

watch([keyword, ownerFilter, admissionPool], () => {
  pagination.value.page = 1
})

const formatNumber = (value?: number | null, digits = 4) => {
  if (value == null || !Number.isFinite(value)) return '-'
  return value.toFixed(digits).replace(/\.?0+$/, '')
}
const formatPercent = (value?: number | null) => {
  if (value == null || !Number.isFinite(value)) return '-'
  return `${formatNumber(value * 100, 2)}%`
}
const formatInteger = (value?: number | null) =>
  value == null ? '-' : value.toLocaleString('zh-CN')
const formatDate = (value?: string | null) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}
const tierTagType = (tier?: number | null): 'success' | 'primary' | 'warning' | 'info' => {
  switch (tier) {
    case 1: return 'success'
    case 2: return 'primary'
    case 3: return 'warning'
    default: return 'info'
  }
}
const eventLabel = (event: string) => ({
  admitted: '首次入库',
  upgraded: '升级通过',
  upgrade_rejected: '升级被拒',
  upgrade_failed: '写库失败'
} as Record<string, string>)[event] || event

const errorText = (error: unknown) => error instanceof Error ? error.message : String(error)
const viewResult = (taskId: string) => router.push(`/factor-library/backtest/result/${taskId}`)

const loadData = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const result = await window.electronAPI.backtest.listAdmittedFactorsAll(admissionPool.value)
    if (!result.success || !result.data) throw new Error(result.error || '加载已入库因子失败')
    const data: AdmittedFactorListResponse = result.data
    factors.value = [...(data.factors || [])].sort((a, b) =>
      new Date(b.admitted_at || 0).getTime() - new Date(a.admitted_at || 0).getTime()
    )
    pagination.value.page = 1
  } catch (error) {
    loadError.value = `${errorText(error)}；已保留上次加载的数据`
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
  }
}

const openDetail = async (factorId: string) => {
  detailVisible.value = true
  detailLoading.value = true
  detailError.value = ''
  detail.value = null
  detailVersions.value = []
  detailEvents.value = []
  try {
    const result = await window.electronAPI.backtest.getAdmittedFactorDetailAll(factorId, admissionPool.value)
    if (!result.success || !result.data) {
      const message = result.error || '加载因子详情失败'
      throw new Error(/404/.test(message) ? '因子不存在或不在可见范围内' : message)
    }
    detail.value = result.data.factor ?? result.data
    detailVersions.value = result.data.versions || []
    detailEvents.value = result.data.events || []
  } catch (error) {
    const message = errorText(error)
    detailError.value = /404/.test(message) ? '因子不存在或不在可见范围内' : message
  } finally {
    detailLoading.value = false
  }
}

onMounted(async () => {
  await loadPoolOptions()
  await loadData()
})
</script>

<style scoped lang="scss">
.admitted-factors-page {
  height: calc(100vh - 60px - 24px - 40px);
  padding: 16px;
  box-sizing: border-box;
  background: #f5f7fa;
  color: #303133;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    margin-bottom: 14px;

    h2 { margin: 0 0 4px; font-size: 20px; font-weight: 600; }
    p { margin: 0; color: #909399; font-size: 13px; }
  }

  .card {
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }

  .load-error { margin-bottom: 12px; flex-shrink: 0; }
  .main-card {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 4px 14px 14px;

    :deep(.el-tabs) {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    :deep(.el-tabs__header) {
      flex-shrink: 0;
    }
    :deep(.el-tabs__content) {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    :deep(.el-tab-pane) {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
  }
  .table-wrap {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
  .pagination-wrapper {
    padding: 8px 16px;
    display: flex;
    justify-content: flex-end;
    border-top: 1px solid #e4e7ed;
    flex-shrink: 0;

    :deep(.el-pagination) {
      --el-pagination-font-size: 12px;
      --el-pagination-button-width: 24px;
      --el-pagination-button-height: 24px;
      --el-pagination-button-color: #606266;
      font-size: 12px;

      .el-pager li,
      .btn-prev,
      .btn-next {
        border-radius: 4px;
        font-size: 12px;
        min-width: 24px;
        height: 24px;
        line-height: 24px;
      }
      .el-pagination__total {
        font-size: 12px;
        line-height: 24px;
      }
      .el-pagination__sizes {
        font-size: 12px;
        .el-select {
          .el-input__inner { font-size: 12px; }
        }
      }
    }
  }
  .toolbar { flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; }
  .toolbar-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .toolbar-right { display: flex; align-items: center; gap: 8px; }
  .search-input { width: 280px; }
  .muted { color: #909399; font-size: 12px; }
  .factor-name { font-weight: 500; }
  .factor-id { margin-top: 3px; color: #909399; font-size: 12px; font-family: monospace; }
  .detail-body { min-height: 120px; }
  .detail-collapse { margin-top: 14px; }
  .timeline-title {
    display: flex;
    align-items: center;
    gap: 8px;
    strong { font-size: 14px; }
  }
  .timeline-meta {
    margin-top: 4px;
    color: #909399;
    font-size: 12px;
  }
  .reject-reason { line-height: 1.6; }
}
</style>
