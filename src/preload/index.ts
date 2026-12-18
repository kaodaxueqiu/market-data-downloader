import { contextBridge, ipcRenderer } from 'electron'

// 暴露安全的API到渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 窗口控制
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized')
  },

  // 应用信息
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getPath: (name: 'desktop' | 'downloads' | 'documents') => ipcRenderer.invoke('app:getPath', name)
  },

  // 配置管理
  config: {
    get: (key?: string) => ipcRenderer.invoke('config:get', key),
    set: (key: string, value: any) => ipcRenderer.invoke('config:set', key, value),
    getApiKeys: () => ipcRenderer.invoke('config:getApiKeys'),
    saveApiKey: (apiKey: string, name: string, isDefault: boolean) => 
      ipcRenderer.invoke('config:saveApiKey', apiKey, name, isDefault),
    saveApiKeyWithCredentials: (apiKey: string, name: string, isDefault: boolean) => 
      ipcRenderer.invoke('config:saveApiKeyWithCredentials', apiKey, name, isDefault),
    deleteApiKey: (id: string) => ipcRenderer.invoke('config:deleteApiKey', id),
    setDefaultApiKey: (id: string) => ipcRenderer.invoke('config:setDefaultApiKey', id),
    getFullApiKey: (id: string) => ipcRenderer.invoke('config:getFullApiKey', id),
    getDatabaseCredentials: (id: string) => ipcRenderer.invoke('config:getDatabaseCredentials', id),
    // 🆕 菜单权限相关
    getMenuPermissions: (apiKeyId: string) => ipcRenderer.invoke('config:getMenuPermissions', apiKeyId),
    refreshMenuPermissions: (apiKeyId: string) => ipcRenderer.invoke('config:refreshMenuPermissions', apiKeyId),
    refreshDefaultKeyPermissions: () => ipcRenderer.invoke('config:refreshDefaultKeyPermissions'),
    // 🆕 管理接口
    fetchAllApiKeys: () => ipcRenderer.invoke('config:fetchAllApiKeys'),
    fetchApiKeyDetail: (key: string) => ipcRenderer.invoke('config:fetchApiKeyDetail', key),
    createApiKey: (data: any) => ipcRenderer.invoke('config:createApiKey', data),
    updateApiKey: (key: string, data: any) => ipcRenderer.invoke('config:updateApiKey', key, data),
    deleteApiKeyAdmin: (key: string) => ipcRenderer.invoke('config:deleteApiKeyAdmin', key),
    revokeApiKey: (key: string) => ipcRenderer.invoke('config:revokeApiKey', key),
    reactivateApiKey: (key: string) => ipcRenderer.invoke('config:reactivateApiKey', key),
    fetchPermissionConfig: (key: string) => ipcRenderer.invoke('config:fetchPermissionConfig', key),
    fetchPermissionRegistry: () => ipcRenderer.invoke('config:fetchPermissionRegistry'),
    patchPermissionConfig: (key: string, updates: any) => ipcRenderer.invoke('config:patchPermissionConfig', key, updates),
    fetchDatabaseConfig: (key: string) => ipcRenderer.invoke('config:fetchDatabaseConfig', key),
    updateDatabaseConfig: (key: string, config: any) => ipcRenderer.invoke('config:updateDatabaseConfig', key, config)
  },

  // 对话框
  dialog: {
    selectDirectory: () => ipcRenderer.invoke('dialog:selectDirectory'),
    showSaveDialog: (options: any) => ipcRenderer.invoke('dialog:showSaveDialog', options),
    showOpenDialog: (options: any) => ipcRenderer.invoke('dialog:showOpenDialog', options)
  },

  // Shell操作
  shell: {
    showItemInFolder: (filePath: string) => 
      ipcRenderer.invoke('shell:showItemInFolder', filePath),
    openPath: (path: string) => 
      ipcRenderer.invoke('shell:openPath', path),
    openWithSystemApp: (url: string, fileName: string) =>
      ipcRenderer.invoke('file:openWithSystemApp', url, fileName),
    extractDoc: (url: string) =>
      ipcRenderer.invoke('file:extractDoc', url),
    downloadFile: (url: string, savePath: string, onProgress?: (percent: number) => void) => {
      // 监听下载进度
      if (onProgress) {
        const progressHandler = (_event: any, data: any) => {
          if (data.url === url) {
            onProgress(data.percent)
          }
        }
        ipcRenderer.on('shell:download-progress', progressHandler)
      }
      return ipcRenderer.invoke('shell:downloadFile', url, savePath)
    },
    calculateMD5: (filePath: string) => 
      ipcRenderer.invoke('shell:calculateMD5', filePath)
  },

  // 下载管理 - 基于异步任务系统
  download: {
    // 新的任务系统API
    query: (params: any) => ipcRenderer.invoke('download:query', params),
    createTask: (params: any) => ipcRenderer.invoke('download:createTask', params),
    getTasks: () => ipcRenderer.invoke('download:getTasks'),
    getTask: (taskId: string) => ipcRenderer.invoke('download:getTask', taskId),
    cancelTask: (taskId: string) => ipcRenderer.invoke('download:cancelTask', taskId),
    downloadTaskFile: (taskId: string, filePath: string) => 
      ipcRenderer.invoke('download:downloadTaskFile', taskId, filePath),
    clearCompleted: () => ipcRenderer.invoke('download:clearCompleted'),
    
    // 兼容旧接口
    start: (params: any) => ipcRenderer.invoke('download:start', params),
    getProgress: (taskId: string) => ipcRenderer.invoke('download:getProgress', taskId),
    pause: (taskId: string) => ipcRenderer.invoke('download:pause', taskId),
    resume: (taskId: string) => ipcRenderer.invoke('download:resume', taskId),
    cancel: (taskId: string) => ipcRenderer.invoke('download:cancel', taskId),
    getHistory: () => ipcRenderer.invoke('download:getHistory'),
    clearHistory: (olderThanDays: number) => 
      ipcRenderer.invoke('download:clearHistory', olderThanDays)
  },

  // 数据字典 (53个数据源)
  dictionary: {
    setApiKey: (apiKey: string) => ipcRenderer.invoke('dictionary:setApiKey', apiKey),
    getMarkets: () => ipcRenderer.invoke('dictionary:getMarkets'),
    getSources: (market?: string) => ipcRenderer.invoke('dictionary:getSources', market),
    getSourceDetail: (code: string) => ipcRenderer.invoke('dictionary:getSourceDetail', code),
    getDecodedFormat: (code: string) => ipcRenderer.invoke('dictionary:getDecodedFormat', code),
    getRawFormat: (code: string) => ipcRenderer.invoke('dictionary:getRawFormat', code),
    getFields: (code: string, enabledOnly?: boolean) => ipcRenderer.invoke('dictionary:getFields', code, enabledOnly),
    search: (keyword: string) => ipcRenderer.invoke('dictionary:search', keyword),
    compare: (sourceCodes: string[]) => ipcRenderer.invoke('dictionary:compare', sourceCodes),
    getCode: (code: string, language: string) => ipcRenderer.invoke('dictionary:getCode', code, language),
    previewSource: (code: string) => ipcRenderer.invoke('dictionary:previewSource', code)
  },

  // 🆕 全局搜索
  search: {
    global: (keyword: string, limit?: number) => ipcRenderer.invoke('search:global', keyword, limit)
  },

  // 🆕 WebSocket 实时订阅（任务管理模式）
  subscription: {
    connect: (apiKey: string) => ipcRenderer.invoke('subscription:connect', apiKey),
    disconnect: () => ipcRenderer.invoke('subscription:disconnect'),
    getWebSocketStatus: () => ipcRenderer.invoke('subscription:getWebSocketStatus'),
    createTask: (apiKey: string, config: any) => ipcRenderer.invoke('subscription:createTask', apiKey, config),
    stopTask: (taskId: string) => ipcRenderer.invoke('subscription:stopTask', taskId),
    disconnectTask: (taskId: string) => ipcRenderer.invoke('subscription:disconnectTask', taskId),
    getAllTasks: () => ipcRenderer.invoke('subscription:getAllTasks'),
    getTask: (taskId: string) => ipcRenderer.invoke('subscription:getTask', taskId),
    // WebSocket 事件监听
    onConnected: (callback: () => void) => ipcRenderer.on('ws:connected', callback),
    onDisconnected: (callback: () => void) => ipcRenderer.on('ws:disconnected', callback),
    onData: (callback: (event: any, data: any) => void) => ipcRenderer.on('ws:data', callback),
    onError: (callback: (event: any, error: string) => void) => ipcRenderer.on('ws:error', callback),
    onStats: (callback: (event: any, stats: any) => void) => ipcRenderer.on('ws:stats', callback),
    onSubscribed: (callback: (event: any, data: any) => void) => ipcRenderer.on('ws:subscribed', callback),
    // 移除监听器
    removeListener: (channel: string, callback: any) => ipcRenderer.removeListener(channel, callback)
  },

  // 数据库字典 (PostgreSQL 755张表 + ClickHouse)
  dbdict: {
    setApiKey: (apiKey: string) => ipcRenderer.invoke('dbdict:setApiKey', apiKey),
    getDatasources: () => ipcRenderer.invoke('dbdict:getDatasources'),
    getTables: (engine: string, database: string, params?: any) =>
      ipcRenderer.invoke('dbdict:getTables', engine, database, params),
    getTableDetail: (engine: string, database: string, tableName: string) =>
      ipcRenderer.invoke('dbdict:getTableDetail', engine, database, tableName),
    getTableFields: (engine: string, database: string, tableName: string) =>
      ipcRenderer.invoke('dbdict:getTableFields', engine, database, tableName),
    getCategories: (engine: string, database: string) =>
      ipcRenderer.invoke('dbdict:getCategories', engine, database),
    search: (keyword: string) =>
      ipcRenderer.invoke('dbdict:search', keyword),
    getStats: (engine: string, database: string) =>
      ipcRenderer.invoke('dbdict:getStats', engine, database),
    clearCache: (engine: string, database: string) =>
      ipcRenderer.invoke('dbdict:clearCache', engine, database),
    previewTable: (engine: string, database: string, tableName: string, limit?: number, page?: number, columns?: string, filter?: string) =>
      ipcRenderer.invoke('dbdict:previewTable', engine, database, tableName, limit, page, columns, filter),
  },
  
  // 因子库API
  factor: {
    setApiKey: (apiKey: string) => ipcRenderer.invoke('factor:setApiKey', apiKey),
    getCategories: () => ipcRenderer.invoke('factor:getCategories'),
    getTags: (tagType?: string) => ipcRenderer.invoke('factor:getTags', tagType),
    getFactorList: (params: any) => ipcRenderer.invoke('factor:getFactorList', params),
    getFactorDetail: (factorId: number) => ipcRenderer.invoke('factor:getFactorDetail', factorId),
    downloadFactorData: (params: any) => ipcRenderer.invoke('factor:downloadFactorData', params),
    getFactorPerformance: (factorId: number, days?: number) => ipcRenderer.invoke('factor:getFactorPerformance', factorId, days),
    // 仓库相关（旧版）
    getMyRepos: () => ipcRenderer.invoke('factor:getMyRepos'),
    getRepoFactors: (owner: string, repo: string) => ipcRenderer.invoke('factor:getRepoFactors', owner, repo),
    getAllRepos: () => ipcRenderer.invoke('factor:getAllRepos'),
    // 执行任务相关
    createJob: (params: any) => ipcRenderer.invoke('factor:createJob', params),
    getMyJobs: (params?: any) => ipcRenderer.invoke('factor:getMyJobs', params),
    getJobDetail: (jobId: string) => ipcRenderer.invoke('factor:getJobDetail', jobId),
    getJobLogs: (jobId: string) => ipcRenderer.invoke('factor:getJobLogs', jobId),
    getJobResult: (jobId: string) => ipcRenderer.invoke('factor:getJobResult', jobId),
    getAllJobs: (params?: any) => ipcRenderer.invoke('factor:getAllJobs', params),
    // 获取文件内容
    getFileContent: (owner: string, repo: string, filePath: string, ref?: string) => 
      ipcRenderer.invoke('factor:getFileContent', owner, repo, filePath, ref),
    // 我的因子专属库
    myStatus: () => ipcRenderer.invoke('factor:myStatus'),
    myInit: () => ipcRenderer.invoke('factor:myInit'),
    // 私有数据仓库 · CH 专属库
    myCHStatus: () => ipcRenderer.invoke('factor:myCHStatus'),
    myCHInit: () => ipcRenderer.invoke('factor:myCHInit'),
    // 私有数据仓库 · 建表
    myCHTypes: () => ipcRenderer.invoke('factor:myCHTypes'),
    myCHTables: () => ipcRenderer.invoke('factor:myCHTables'),
    myCHCreateTable: (data: {
      table_name: string
      columns: { name: string; type: string; comment?: string }[]
      engine: string
      order_by: string[]
      primary_key?: string[]
    }) => ipcRenderer.invoke('factor:myCHCreateTable', data),
    myCHTruncateTable: (tableName: string) => ipcRenderer.invoke('factor:myCHTruncateTable', tableName),
    myCHDropTable: (tableName: string) => ipcRenderer.invoke('factor:myCHDropTable', tableName),
    myCHTableSchema: (tableName: string) => ipcRenderer.invoke('factor:myCHTableSchema', tableName),
    myCHPreviewTable: (tableName: string) => ipcRenderer.invoke('factor:myCHPreviewTable', tableName),
    myCHAlterTable: (data: {
      table_name: string
      actions: { action: string; name: string; new_name?: string; type?: string; comment?: string; after?: string }[]
    }) => ipcRenderer.invoke('factor:myCHAlterTable', data),
    // 填充数据（第三步）
    myCHFillCreateConfig: (data: any) => ipcRenderer.invoke('factor:myCHFillCreateConfig', data),
    myCHFillListConfigs: () => ipcRenderer.invoke('factor:myCHFillListConfigs'),
    myCHFillDeleteConfig: (configId: number) => ipcRenderer.invoke('factor:myCHFillDeleteConfig', configId),
    myCHFillExecute: (configId: number) => ipcRenderer.invoke('factor:myCHFillExecute', configId),
    myCHFillListTasks: (configId?: number) => ipcRenderer.invoke('factor:myCHFillListTasks', configId),
    myCHFillCancelTask: (taskId: string) => ipcRenderer.invoke('factor:myCHFillCancelTask', taskId),
    myCHFillToggleSchedule: (data: { config_id: number; enabled: boolean }) => ipcRenderer.invoke('factor:myCHFillToggleSchedule', data),
    myCategories: () => ipcRenderer.invoke('factor:myCategories'),
    myList: (params?: { category_l3_id?: number; status?: string; keyword?: string; page?: number; page_size?: number }) =>
      ipcRenderer.invoke('factor:myList', params || {}),
    myCreate: (data: { factor_code: string; factor_name: string; category_l3_id: number; expression: string; expression_type?: 'expr' | 'py_file' | 'py_code'; factor_code_meta?: { entrypoint?: string; allow_pandas?: boolean; result_mode?: string; factor_aggregation?: string; requires?: string[]; isolation?: boolean }; factor_name_en?: string; description?: string; data_sources?: Record<string, string[]>; lookback_period?: number }) =>
      ipcRenderer.invoke('factor:myCreate', data),
    myBatchCreate: (factors: any[]) => ipcRenderer.invoke('factor:myBatchCreate', factors),
    myDetail: (factorId: string | number) => ipcRenderer.invoke('factor:myDetail', factorId),
    myUpdate: (factorId: string | number, data: any) => ipcRenderer.invoke('factor:myUpdate', factorId, data),
    myDelete: (factorId: string | number) => ipcRenderer.invoke('factor:myDelete', factorId),
    myBatchDelete: (factorIds: string[]) => ipcRenderer.invoke('factor:myBatchDelete', factorIds),
    // 分类管理
    myCategoryCreate: (level: 1 | 2 | 3, data: any) => ipcRenderer.invoke('factor:myCategoryCreate', level, data),
    myCategoryUpdate: (level: 1 | 2 | 3, id: number, data: any) => ipcRenderer.invoke('factor:myCategoryUpdate', level, id, data),
    myCategoryDelete: (level: 1 | 2 | 3, id: number) => ipcRenderer.invoke('factor:myCategoryDelete', level, id),
    // 标签管理
    myTags: (type?: string) => ipcRenderer.invoke('factor:myTags', type),
    myTagCreate: (data: any) => ipcRenderer.invoke('factor:myTagCreate', data),
    myTagUpdate: (id: number, data: any) => ipcRenderer.invoke('factor:myTagUpdate', id, data),
    myTagDelete: (id: number) => ipcRenderer.invoke('factor:myTagDelete', id),
    // 因子回测
    myBacktest: (data: any) => ipcRenderer.invoke('factor:myBacktest', data),
    // 因子回测历史
    myBacktestHistory: (factorId: string | number) => ipcRenderer.invoke('factor:myBacktestHistory', factorId),
    // Py文件源码（远程MinIO存储）
    selectPyFile: () => ipcRenderer.invoke('factor:selectPyFile'),
    uploadSourceFile: (factorId: string, filePath: string) => ipcRenderer.invoke('factor:uploadSourceFile', factorId, filePath),
    getSourceFile: (factorId: string, version?: number) => ipcRenderer.invoke('factor:getSourceFile', factorId, version),
    deleteSourceFile: (factorId: string, version?: number) => ipcRenderer.invoke('factor:deleteSourceFile', factorId, version),
    // 自定义股票域文件
    selectUniverseFile: () => ipcRenderer.invoke('factor:selectUniverseFile'),
    uploadUniverseFile: (factorId: string, filePath: string) => ipcRenderer.invoke('factor:uploadUniverseFile', factorId, filePath),
    getUniverseFile: (factorId: string, version?: number) => ipcRenderer.invoke('factor:getUniverseFile', factorId, version),
    // 版本与广场
    myVersions: (factorId: string) => ipcRenderer.invoke('factor:myVersions', factorId),
    myVersionDetail: (factorId: string, version: number) => ipcRenderer.invoke('factor:myVersionDetail', factorId, version),
    deleteVersion: (factorId: string, version: number) => ipcRenderer.invoke('factor:deleteVersion', factorId, version),
    submitPlaza: (factorId: string, remark: string, version?: number) => ipcRenderer.invoke('factor:submitPlaza', factorId, remark, version),
    plazaCategories: () => ipcRenderer.invoke('factor:plazaCategories'),
    plazaSubmissions: (params?: any) => ipcRenderer.invoke('factor:plazaSubmissions', params),
    plazaList: (params?: any) => ipcRenderer.invoke('factor:plazaList', params),
    plazaDetail: (plazaId: number) => ipcRenderer.invoke('factor:plazaDetail', plazaId),
    plazaSource: (plazaId: string, version?: number) => ipcRenderer.invoke('factor:plazaSource', plazaId, version),
    plazaVersions: (factorId: string) => ipcRenderer.invoke('factor:plazaVersions', factorId),
    // 表达式字典
    getExpressionFunctions: (category?: string) => ipcRenderer.invoke('factor:getExpressionFunctions', category),
    getExpressionFunctionList: () => ipcRenderer.invoke('factor:getExpressionFunctionList'),
    syncExpressionCatalog: () => ipcRenderer.invoke('factor:syncExpressionCatalog')
  },

  // 因子回测API
  backtest: {
    submit: (data: any) => ipcRenderer.invoke('backtest:submit', data),
    getTasks: (params?: { page?: number; page_size?: number; status?: string; task_type?: string; research_mode?: string; start_date?: string; end_date?: string; sort_field?: string; sort_order?: string }) => 
      ipcRenderer.invoke('backtest:getTasks', params || {}),
    getTaskDetail: (taskId: string) => ipcRenderer.invoke('backtest:getTaskDetail', taskId),
    getTasksSummary: () => ipcRenderer.invoke('backtest:getTasksSummary'),
    getResult: (taskId: string) => ipcRenderer.invoke('backtest:getResult', taskId),
    getDailyMetrics: (taskId: string, params?: { page?: number; page_size?: number; start_date?: string; end_date?: string }) => 
      ipcRenderer.invoke('backtest:getDailyMetrics', taskId, params),
    cancelTask: (taskId: string) => ipcRenderer.invoke('backtest:cancelTask', taskId),
    deleteTask: (taskId: string) => ipcRenderer.invoke('backtest:deleteTask', taskId),
    downloadRankIC: (taskId: string, period: number) =>
      ipcRenderer.invoke('backtest:downloadRankIC', taskId, period),
    downloadLedgerAudit: (taskId: string, period: number, group: number) =>
      ipcRenderer.invoke('backtest:downloadLedgerAudit', taskId, period, group),
    myFactorCollinearity: (taskId: string, topK?: number, minOverlap?: number) =>
      ipcRenderer.invoke('backtest:myFactorCollinearity', taskId, topK, minOverlap),
    listAdmittedFactors: (admissionPool = 'zz1000') =>
      ipcRenderer.invoke('backtest:listAdmittedFactors', admissionPool),
    getAdmittedFactorDetail: (factorId: string, admissionPool = 'zz1000') =>
      ipcRenderer.invoke('backtest:getAdmittedFactorDetail', factorId, admissionPool),
    listAdmittedFactorsAll: (admissionPool = 'zz1000') =>
      ipcRenderer.invoke('backtest:listAdmittedFactorsAll', admissionPool),
    getAdmittedFactorDetailAll: (factorId: string, admissionPool = 'zz1000') =>
      ipcRenderer.invoke('backtest:getAdmittedFactorDetailAll', factorId, admissionPool),
    getStockPools: () => ipcRenderer.invoke('backtest:getStockPools'),
    getPriceTypeOptions: () => ipcRenderer.invoke('backtest:getPriceTypeOptions'),
    getAdmissionConfig: () => ipcRenderer.invoke('backtest:getAdmissionConfig'),
    saveAdmissionConfig: (yaml: string) => ipcRenderer.invoke('backtest:saveAdmissionConfig', yaml),
    getQuotaConfig: () => ipcRenderer.invoke('backtest:getQuotaConfig'),
    saveQuotaConfig: (yaml: string) => ipcRenderer.invoke('backtest:saveQuotaConfig', yaml),
    download: (taskId: string, options?: { format?: 'csv' | 'xlsx'; type?: 'summary' | 'daily' | 'all'; period?: number }) =>
      ipcRenderer.invoke('backtest:download', taskId, options),
    report: (taskId: string, options?: { period?: number }) =>
      ipcRenderer.invoke('backtest:report', taskId, options),
    getFactorValues: (taskId: string, params?: { trade_date?: string; stock_code?: string; sort_by?: string; sort_order?: string; page?: number; page_size?: number }) =>
      ipcRenderer.invoke('backtest:getFactorValues', taskId, params),
    getFactorValueDates: (taskId: string) =>
      ipcRenderer.invoke('backtest:getFactorValueDates', taskId),
    getFactorValueStats: (taskId: string, tradeDate: string) =>
      ipcRenderer.invoke('backtest:getFactorValueStats', taskId, tradeDate),
    getFactorValueDistribution: (taskId: string, params: { trade_date: string; bins?: number }) =>
      ipcRenderer.invoke('backtest:getFactorValueDistribution', taskId, params),
    downloadFactorValues: (taskId: string, tradeDate?: string) =>
      ipcRenderer.invoke('backtest:downloadFactorValues', taskId, tradeDate)
  },

  // 翻译代码下载 API
  translate: {
    polars: (data: any) => ipcRenderer.invoke('translate:polars', data),
    clickhouse: (data: any) => ipcRenderer.invoke('translate:clickhouse', data)
  },

  // 中间统计表 API
  intermediateTable: {
    status: () => ipcRenderer.invoke('intermediateTable:status'),
    init: () => ipcRenderer.invoke('intermediateTable:init'),
    list: () => ipcRenderer.invoke('intermediateTable:list'),
    create: (data: any) => ipcRenderer.invoke('intermediateTable:create', data),
    delete: (tableName: string) => ipcRenderer.invoke('intermediateTable:delete', tableName),
    update: (tableName: string, data: any) => ipcRenderer.invoke('intermediateTable:update', tableName, data),
    setTtl: (tableName: string, ttl: string) => ipcRenderer.invoke('intermediateTable:setTtl', tableName, ttl),
    build: (data: any) => ipcRenderer.invoke('intermediateTable:build', data),
    buildStatus: (buildId: string) => ipcRenderer.invoke('intermediateTable:buildStatus', buildId),
    dedup: () => ipcRenderer.invoke('intermediateTable:dedup'),
    createFromDDL: (data: any) => ipcRenderer.invoke('intermediateTable:createFromDDL', data)
  },

  // Python 代码静态校验
  validatePython: (data: { code: string; requires?: string[] }) => ipcRenderer.invoke('validate:python', data),

  // 数据缓存管理 API
  marketData: {
    listDefinitions: () => ipcRenderer.invoke('marketData:listDefinitions'),
    getDefinition: (id: number) => ipcRenderer.invoke('marketData:getDefinition', id),
    triggerSync: (id: number, body: { mode: string; from?: string; to?: string }) =>
      ipcRenderer.invoke('marketData:triggerSync', id, body),
    listRuns: (params?: { definition_id?: number; limit?: number }) =>
      ipcRenderer.invoke('marketData:listRuns', params || {}),
    calendar: (id: number, from?: string, to?: string) =>
      ipcRenderer.invoke('marketData:calendar', id, from, to),
    listInstances: () => ipcRenderer.invoke('marketData:listInstances'),
    createDefinition: (body: any) => ipcRenderer.invoke('marketData:createDefinition', body),
    updateDefinition: (id: number, body: any) => ipcRenderer.invoke('marketData:updateDefinition', id, body),
    deleteDefinition: (id: number) => ipcRenderer.invoke('marketData:deleteDefinition', id),
    flushDb: (instanceId: number, db: number) => ipcRenderer.invoke('marketData:flushDb', instanceId, db),
    dbStats: (instanceId: number, db: number) => ipcRenderer.invoke('marketData:dbStats', instanceId, db),
    keys: (instanceId: number, params: { db: number; match?: string; cursor?: string; count?: number }) =>
      ipcRenderer.invoke('marketData:keys', instanceId, params),
    value: (instanceId: number, db: number, key: string) =>
      ipcRenderer.invoke('marketData:value', instanceId, db, key),
    instanceDbs: (instanceId: number) => ipcRenderer.invoke('marketData:instanceDbs', instanceId),
    sourceDatabases: (sourceType: string) => ipcRenderer.invoke('marketData:sourceDatabases', sourceType),
    sourceTables: (sourceType: string, database: string) =>
      ipcRenderer.invoke('marketData:sourceTables', sourceType, database),
    sourceColumns: (sourceType: string, database: string, table: string) =>
      ipcRenderer.invoke('marketData:sourceColumns', sourceType, database, table),
  },

  // IM API
  im: {
    getToken: () => ipcRenderer.invoke('im:getToken'),
    searchUsers: (keyword: string, token: string) => ipcRenderer.invoke('im:searchUsers', keyword, token),
    openWindow: () => ipcRenderer.invoke('im:openWindow'),
  },

  // 数据库权限管理 API
  dbPermissions: {
    listDatabases: (dbType?: string) => ipcRenderer.invoke('dbPerm:listDatabases', dbType),
    listTables: (dbType: string, dbName: string) => ipcRenderer.invoke('dbPerm:listTables', dbType, dbName),
    listUsers: (dbType?: string) => ipcRenderer.invoke('dbPerm:listUsers', dbType),
    createUser: (body: any) => ipcRenderer.invoke('dbPerm:createUser', body),
    deleteUser: (username: string, dbType?: string) => ipcRenderer.invoke('dbPerm:deleteUser', username, dbType),
    changePassword: (username: string, body: any) => ipcRenderer.invoke('dbPerm:changePassword', username, body),
    getUserGrants: (username: string, dbType?: string) => ipcRenderer.invoke('dbPerm:getUserGrants', username, dbType),
    grantPrivileges: (username: string, body: any) => ipcRenderer.invoke('dbPerm:grantPrivileges', username, body),
    revokePrivileges: (username: string, body: any) => ipcRenderer.invoke('dbPerm:revokePrivileges', username, body),
    revokeAllPrivileges: (username: string, body: any) => ipcRenderer.invoke('dbPerm:revokeAllPrivileges', username, body),
    batchGrant: (username: string, body: any) => ipcRenderer.invoke('dbPerm:batchGrant', username, body),
    listResourceGrants: (dbType: string, database: string, tables: string[]) =>
      ipcRenderer.invoke('dbPerm:listResourceGrants', dbType, database, tables),
    batchGrantUsers: (body: any) =>
      ipcRenderer.invoke('dbPerm:batchGrantUsers', body),
    createDatabase: (body: { db_type: string; name: string }) =>
      ipcRenderer.invoke('dbPerm:createDatabase', body),
    dropDatabase: (dbType: string, dbName: string) =>
      ipcRenderer.invoke('dbPerm:dropDatabase', dbType, dbName),
    createTable: (dbType: string, dbName: string, body: any) =>
      ipcRenderer.invoke('dbPerm:createTable', dbType, dbName, body),
    dropTable: (dbType: string, dbName: string, tableName: string) =>
      ipcRenderer.invoke('dbPerm:dropTable', dbType, dbName, tableName),
    moveTable: (dbType: string, dbName: string, tableName: string, body: { target_database?: string; target_table: string }) =>
      ipcRenderer.invoke('dbPerm:moveTable', dbType, dbName, tableName, body),
  },

  // 研究成果API
  research: {
    getList: (params?: { page?: number; page_size?: number; researcher?: string; status?: string; keyword?: string; research_mode?: string; admission_pool?: string; admission_passed?: boolean; start_date?: string; end_date?: string; sort_by?: string; sort_order?: string }) =>
      ipcRenderer.invoke('research:getList', params || {}),
    getDetail: (factorId: string) => ipcRenderer.invoke('research:getDetail', factorId),
    getStats: (params?: { researcher?: string; status?: string; keyword?: string; research_mode?: string; admission_pool?: string; admission_passed?: boolean; start_date?: string; end_date?: string }) =>
      ipcRenderer.invoke('research:getStats', params),
    getResearchers: () => ipcRenderer.invoke('research:getResearchers'),
    getResult: (factorId: string) => ipcRenderer.invoke('research:getResult', factorId)
  },

  // 数据工单API
  workorder: {
    submit: (data: { field_name: string; field_desc?: string; calc_logic?: string }) =>
      ipcRenderer.invoke('workorder:submit', data),
    getMyList: (params?: { page?: number; page_size?: number; status?: string }) =>
      ipcRenderer.invoke('workorder:getMyList', params || {}),
    getAllList: (params?: { page?: number; page_size?: number; status?: string; user_id?: string }) =>
      ipcRenderer.invoke('workorder:getAllList', params || {}),
    getDetail: (id: number) =>
      ipcRenderer.invoke('workorder:getDetail', id),
    updateStatus: (id: number, data: { status: string; reject_reason?: string; admin_note?: string }) =>
      ipcRenderer.invoke('workorder:updateStatus', id, data),
    getStats: () =>
      ipcRenderer.invoke('workorder:getStats')
  },

  // 基金管理API
  fund: {
    setApiKey: (apiKey: string) => ipcRenderer.invoke('fund:setApiKey', apiKey),
    getCustodians: () => ipcRenderer.invoke('fund:getCustodians'),
    getBrokers: () => ipcRenderer.invoke('fund:getBrokers'),
    createFund: (fundData: any) => ipcRenderer.invoke('fund:createFund', fundData),
    getFundList: (params?: any) => ipcRenderer.invoke('fund:getFundList', params),
    getFundDetail: (code: string) => ipcRenderer.invoke('fund:getFundDetail', code),
    updateFund: (code: string, fundData: any) => ipcRenderer.invoke('fund:updateFund', code, fundData),
    deleteFund: (code: string) => ipcRenderer.invoke('fund:deleteFund', code),
    liquidateFund: (code: string, liquidateDate: string, reason?: string) => ipcRenderer.invoke('fund:liquidateFund', code, liquidateDate, reason),
    restoreFund: (code: string, restoreDate: string, reason?: string) => ipcRenderer.invoke('fund:restoreFund', code, restoreDate, reason),
    uploadReport: (formData: any) => ipcRenderer.invoke('fund:uploadReport', formData),
    getReportList: (params?: any) => ipcRenderer.invoke('fund:getReportList', params),
    getReportDownloadUrl: (reportId: number) => ipcRenderer.invoke('fund:getReportDownloadUrl', reportId),
    deleteReport: (reportId: number) => ipcRenderer.invoke('fund:deleteReport', reportId),
    // 净值管理
    createNav: (data: any) => ipcRenderer.invoke('fund:createNav', data),
    getNavList: (params?: any) => ipcRenderer.invoke('fund:getNavList', params),
    getNavDetail: (navId: number) => ipcRenderer.invoke('fund:getNavDetail', navId),
    updateNav: (navId: number, data: any) => ipcRenderer.invoke('fund:updateNav', navId, data),
    deleteNav: (navId: number) => ipcRenderer.invoke('fund:deleteNav', navId),
    getFundNavHistory: (code: string, params?: any) => ipcRenderer.invoke('fund:getFundNavHistory', code, params),
    getLatestNav: (code: string) => ipcRenderer.invoke('fund:getLatestNav', code),
    getNavChart: (code: string, days: number) => ipcRenderer.invoke('fund:getNavChart', code, days),
    getNavStatistics: (code: string) => ipcRenderer.invoke('fund:getNavStatistics', code),
    // 申购赎回
    createTransaction: (data: any) => ipcRenderer.invoke('fund:createTransaction', data),
    getTransactionList: (params?: any) => ipcRenderer.invoke('fund:getTransactionList', params),
    confirmTransaction: (transId: number, data: any) => ipcRenderer.invoke('fund:confirmTransaction', transId, data),
    cancelTransaction: (transId: number) => ipcRenderer.invoke('fund:cancelTransaction', transId),
    getFundTransactions: (code: string, params?: any) => ipcRenderer.invoke('fund:getFundTransactions', code, params),
    // 基础信息维护
    createCustodian: (data: any) => ipcRenderer.invoke('fund:createCustodian', data),
    updateCustodian: (id: number, data: any) => ipcRenderer.invoke('fund:updateCustodian', id, data),
    deleteCustodian: (id: number) => ipcRenderer.invoke('fund:deleteCustodian', id),
    createBroker: (data: any) => ipcRenderer.invoke('fund:createBroker', data),
    updateBroker: (id: number, data: any) => ipcRenderer.invoke('fund:updateBroker', id, data),
    deleteBroker: (id: number) => ipcRenderer.invoke('fund:deleteBroker', id),
    // 投资者管理
    createInvestor: (data: any) => ipcRenderer.invoke('fund:createInvestor', data),
    getInvestorList: (params?: any) => ipcRenderer.invoke('fund:getInvestorList', params),
    getInvestorDetail: (id: number) => ipcRenderer.invoke('fund:getInvestorDetail', id),
    updateInvestor: (id: number, data: any) => ipcRenderer.invoke('fund:updateInvestor', id, data),
    deleteInvestor: (id: number) => ipcRenderer.invoke('fund:deleteInvestor', id),
    qualifyInvestor: (id: number, data: any) => ipcRenderer.invoke('fund:qualifyInvestor', id, data),
    riskAssessInvestor: (id: number, data: any) => ipcRenderer.invoke('fund:riskAssessInvestor', id, data),
    getInvestorStatistics: () => ipcRenderer.invoke('fund:getInvestorStatistics')
  },

  // 账户/菜单管理
  account: {
    getMyMenus: () => ipcRenderer.invoke('account:getMyMenus'),
    getAllMenus: () => ipcRenderer.invoke('account:getAllMenus')
  },

  // Git 操作（本地 Git 命令）
  git: {
    // 下载代码（纯下载，不建立关联）
    clone: (repoUrl: string, localPath: string, repoFullName: string) => 
      ipcRenderer.invoke('git:clone', repoUrl, localPath, repoFullName),
    // 同步操作
    pull: (localPath: string) => ipcRenderer.invoke('git:pull', localPath),
    push: (localPath: string) => ipcRenderer.invoke('git:push', localPath),
    // 状态查看
    status: (localPath: string) => ipcRenderer.invoke('git:status', localPath),
    diff: (localPath: string, filePath?: string) => ipcRenderer.invoke('git:diff', localPath, filePath),
    diffStaged: (localPath: string, filePath?: string) => ipcRenderer.invoke('git:diffStaged', localPath, filePath),
    // 提交操作
    add: (localPath: string, files: string | string[]) => ipcRenderer.invoke('git:add', localPath, files),
    commit: (localPath: string, message: string) => ipcRenderer.invoke('git:commit', localPath, message),
    // 标签操作
    getLocalTags: (localPath: string) => ipcRenderer.invoke('git:getLocalTags', localPath),
    tagExists: (localPath: string, tagName: string) => ipcRenderer.invoke('git:tagExists', localPath, tagName),
    createTag: (localPath: string, tagName: string, message?: string) => ipcRenderer.invoke('git:createTag', localPath, tagName, message),
    pushTags: (localPath: string) => ipcRenderer.invoke('git:pushTags', localPath),
    // 关联管理（持久化）
    getLocalPath: (repoFullName: string) => ipcRenderer.invoke('git:getLocalPath', repoFullName),
    setLocalPath: (repoFullName: string, localPath: string) => ipcRenderer.invoke('git:setLocalPath', repoFullName, localPath),
    removeLocalPath: (repoFullName: string) => ipcRenderer.invoke('git:removeLocalPath', repoFullName),
    getAllLocalPaths: () => ipcRenderer.invoke('git:getAllLocalPaths'),
    // 智能关联（检测状态 + 自动初始化）
    checkLocalStatus: (localPath: string) => ipcRenderer.invoke('git:checkLocalStatus', localPath),
    initAndLink: (localPath: string, repoFullName: string, remoteUrl: string) => 
      ipcRenderer.invoke('git:initAndLink', localPath, repoFullName, remoteUrl),
    // 文件内容
    getFileContent: (localPath: string, filePath: string) => ipcRenderer.invoke('git:getFileContent', localPath, filePath),
    getRemoteFileContent: (localPath: string, filePath: string) => ipcRenderer.invoke('git:getRemoteFileContent', localPath, filePath),
    // 忽略规则配置
    listFiles: (dirPath: string) => ipcRenderer.invoke('git:listFiles', dirPath),
    readGitignore: (dirPath: string) => ipcRenderer.invoke('git:readGitignore', dirPath),
    writeGitignore: (dirPath: string, content: string) => ipcRenderer.invoke('git:writeGitignore', dirPath, content)
  },

  // SSH 远程连接管理
  ssh: {
    // 测试连接
    testConnection: (config: { host: string; port: number; username: string; password: string }) => 
      ipcRenderer.invoke('ssh:testConnection', config),
    // 连接管理
    connect: (config: any) => ipcRenderer.invoke('ssh:connect', config),
    disconnect: (id: string) => ipcRenderer.invoke('ssh:disconnect', id),
    getStatus: (id: string) => ipcRenderer.invoke('ssh:getStatus', id),
    // 配置管理
    getConfigs: () => ipcRenderer.invoke('ssh:getConfigs'),
    deleteConfig: (id: string) => ipcRenderer.invoke('ssh:deleteConfig', id),
    // 远程路径检查
    checkRemotePath: (id: string, remotePath: string) => ipcRenderer.invoke('ssh:checkRemotePath', id, remotePath),
    // 远程 Git 操作
    execGit: (id: string, command: string) => ipcRenderer.invoke('ssh:execGit', id, command),
    gitStatus: (id: string) => ipcRenderer.invoke('ssh:gitStatus', id),
    gitTags: (id: string) => ipcRenderer.invoke('ssh:gitTags', id),
    gitCommit: (id: string, files: string[], message: string, tagName?: string) => 
      ipcRenderer.invoke('ssh:gitCommit', id, files, message, tagName),
    gitPush: (id: string) => ipcRenderer.invoke('ssh:gitPush', id),
    gitPull: (id: string) => ipcRenderer.invoke('ssh:gitPull', id),
    // 浏览远程目录
    listDirectory: (config: { host: string; port: number; username: string; password: string }, path: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:listDirectory', config, path, osType),
    // 列出远程目录所有文件（用于 .gitignore）
    listFiles: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:listFiles', config, remotePath, osType),
    // 读取远程 .gitignore
    readGitignore: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:readGitignore', config, remotePath, osType),
    // 写入远程 .gitignore
    writeGitignore: (config: { host: string; port: number; username: string; password: string }, remotePath: string, content: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:writeGitignore', config, remotePath, content, osType),
    // 远程初始化 Git 仓库
    initGitRepo: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows', repoFullName: string) =>
      ipcRenderer.invoke('ssh:initGitRepo', config, remotePath, osType, repoFullName),
    // 检查远程 Git remote 配置
    checkGitRemote: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:checkGitRemote', config, remotePath, osType),
    // 设置远程 Git remote
    setGitRemote: (config: { host: string; port: number; username: string; password: string }, remotePath: string, remoteUrl: string, osType: 'linux' | 'windows') =>
      ipcRenderer.invoke('ssh:setGitRemote', config, remotePath, remoteUrl, osType),
    // 打开 SSH 终端
    openTerminal: (host: string, port: number, username: string, remotePath: string) =>
      ipcRenderer.invoke('ssh:openTerminal', host, port, username, remotePath),
    // 仓库级 SSH 配置管理
    getRepoConfig: (repoFullName: string) => ipcRenderer.invoke('ssh:getRepoConfig', repoFullName),
    saveRepoConfig: (repoFullName: string, config: any) => ipcRenderer.invoke('ssh:saveRepoConfig', repoFullName, config),
    removeRepoConfig: (repoFullName: string) => ipcRenderer.invoke('ssh:removeRepoConfig', repoFullName)
  },

  // Gitea API（通过主进程调用，避免CORS）
  gitea: {
    // 仓库查询
    getOrgRepos: (org: string) => ipcRenderer.invoke('gitea:getOrgRepos', org),
    getUserRepos: (username: string) => ipcRenderer.invoke('gitea:getUserRepos', username),
    getUserAccessibleRepos: (org: string, username: string) => ipcRenderer.invoke('gitea:getUserAccessibleRepos', org, username),
    getRepo: (owner: string, repo: string) => ipcRenderer.invoke('gitea:getRepo', owner, repo),
    getBranches: (owner: string, repo: string) => ipcRenderer.invoke('gitea:getBranches', owner, repo),
    getTags: (owner: string, repo: string) => ipcRenderer.invoke('gitea:getTags', owner, repo),
    getCommits: (owner: string, repo: string, params?: any) => ipcRenderer.invoke('gitea:getCommits', owner, repo, params),
    // 仓库管理（管理员）
    createRepo: (org: string, repoData: { name: string; description?: string; private?: boolean }) => 
      ipcRenderer.invoke('gitea:createRepo', org, repoData),
    generateFromTemplate: (templateOwner: string, templateRepo: string, options: { 
      owner: string; name: string; description?: string; private?: boolean; git_content?: boolean; topics?: boolean 
    }) => ipcRenderer.invoke('gitea:generateFromTemplate', templateOwner, templateRepo, options),
    // 文件操作
    getRepoTree: (owner: string, repo: string, ref?: string) => 
      ipcRenderer.invoke('gitea:getRepoTree', owner, repo, ref),
    getFileContent: (owner: string, repo: string, filepath: string, ref?: string) => 
      ipcRenderer.invoke('gitea:getFileContent', owner, repo, filepath, ref),
    putFileContent: (owner: string, repo: string, filepath: string, options: { 
      content: string; message: string; sha?: string; branch?: string 
    }) => ipcRenderer.invoke('gitea:putFileContent', owner, repo, filepath, options),
    // 下发模板（仓库到仓库）
    deployTemplate: (templateOwner: string, templateRepo: string, targetOwner: string, targetRepo: string, options?: { 
      branch?: string; commitMessage?: string 
    }) => ipcRenderer.invoke('gitea:deployTemplate', templateOwner, templateRepo, targetOwner, targetRepo, options),
    editRepo: (owner: string, repo: string, repoData: any) => ipcRenderer.invoke('gitea:editRepo', owner, repo, repoData),
    deleteRepo: (owner: string, repo: string) => ipcRenderer.invoke('gitea:deleteRepo', owner, repo),
    // 协作者管理
    getRepoCollaborators: (owner: string, repo: string) => ipcRenderer.invoke('gitea:getRepoCollaborators', owner, repo),
    addCollaborator: (owner: string, repo: string, username: string, permission?: string) => 
      ipcRenderer.invoke('gitea:addCollaborator', owner, repo, username, permission),
    removeCollaborator: (owner: string, repo: string, username: string) => 
      ipcRenderer.invoke('gitea:removeCollaborator', owner, repo, username),
    // 组织成员
    getOrgMembers: (org: string) => ipcRenderer.invoke('gitea:getOrgMembers', org),
    // 团队管理
    getOrgTeams: (org: string) => ipcRenderer.invoke('gitea:getOrgTeams', org),
    createTeam: (org: string, teamData: { name: string; description?: string; permission?: string }) => 
      ipcRenderer.invoke('gitea:createTeam', org, teamData),
    editTeam: (teamId: number, teamData: any) => ipcRenderer.invoke('gitea:editTeam', teamId, teamData),
    deleteTeam: (teamId: number) => ipcRenderer.invoke('gitea:deleteTeam', teamId),
    getTeamMembers: (teamId: number) => ipcRenderer.invoke('gitea:getTeamMembers', teamId),
    addTeamMember: (teamId: number, username: string) => ipcRenderer.invoke('gitea:addTeamMember', teamId, username),
    removeTeamMember: (teamId: number, username: string) => ipcRenderer.invoke('gitea:removeTeamMember', teamId, username),
    // 用户管理
    getAllUsers: () => ipcRenderer.invoke('gitea:getAllUsers'),
    createUser: (userData: { username: string; email: string; password: string; full_name?: string; must_change_password?: boolean }) => 
      ipcRenderer.invoke('gitea:createUser', userData),
    editUser: (username: string, userData: { full_name?: string; email?: string; active?: boolean; admin?: boolean }) => 
      ipcRenderer.invoke('gitea:editUser', username, userData),
    deleteUser: (username: string) => ipcRenderer.invoke('gitea:deleteUser', username)
  },

  // 静态数据下载 (异步任务系统 - PostgreSQL + ClickHouse)
  staticDownload: {
    createTask: (request: any, apiKey: string, datasource?: 'postgresql' | 'clickhouse' | 'clickhouse_data') => 
      ipcRenderer.invoke('staticDownload:createTask', request, apiKey, datasource),
    getTaskStatus: (taskId: string, apiKey: string) => ipcRenderer.invoke('staticDownload:getTaskStatus', taskId, apiKey),
    downloadFile: (fileId: string, savePath: string, fileName: string, apiKey: string) => 
      ipcRenderer.invoke('staticDownload:downloadFile', fileId, savePath, fileName, apiKey)
  },

  // 自动更新
  updater: {
    checkForUpdates: () => ipcRenderer.invoke('updater:checkForUpdates'),
    downloadUpdate: () => ipcRenderer.invoke('updater:downloadUpdate'),
    quitAndInstall: (filePath: string) => ipcRenderer.invoke('updater:quitAndInstall', filePath)
  },

  // 事件监听
  on: (channel: string, callback: Function) => {
    const validChannels = [
      'download:start',
      'download:progress', 
      'download:complete',
      'download:completed',  // 添加completed事件
      'download:error',
      'download:pause',
      'download:resume',
      'download:cancel',
      'download:task-created',  // 新增任务事件
      'download:task-updated',
      'download:tasks-cleared',
      // 更新事件
      'updater:checking',
      'updater:update-available',
      'updater:update-not-available',
      'updater:download-progress',
      'updater:update-downloaded',
      'updater:error',
      'updater:start-download',
      // SDK下载进度
      'shell:download-progress'
    ]
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => callback(...args))
    }
  },

  // 移除事件监听
  off: (channel: string, callback: Function) => {
    ipcRenderer.removeListener(channel, callback as any)
  }
})

// 类型定义
declare global {
  interface FillConfig {
    id: number
    username: string
    config_name: string
    target_database: string
    target_table: string
    source_type: string
    source_config: any
    write_mode: string
    schedule_cron: string
    schedule_enabled: boolean
    created_at: string
    updated_at: string
  }
  interface FillTask {
    task_id: string
    config_id: number | null
    username: string
    status: string
    triggered_by: string
    generated_sql: string
    rows_affected: number
    error_message: string
    started_at: string | null
    completed_at: string | null
    created_at: string
  }
  interface Window {
    electronAPI: {
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        close: () => Promise<void>
        isMaximized: () => Promise<boolean>
      }
      app: {
        getVersion: () => Promise<string>
        getPath: (name: 'desktop' | 'downloads' | 'documents') => Promise<string>
      }
      config: {
        get: (key?: string) => Promise<any>
        set: (key: string, value: any) => Promise<void>
        getApiKeys: () => Promise<any[]>
        saveApiKey: (apiKey: string, name: string, isDefault: boolean) => Promise<string>
        saveApiKeyWithCredentials: (apiKey: string, name: string, isDefault: boolean) => Promise<any>
        deleteApiKey: (id: string) => Promise<boolean>
        setDefaultApiKey: (id: string) => Promise<boolean>
        getFullApiKey: (id: string) => Promise<string | null>
        getDatabaseCredentials: (id: string) => Promise<any>
        // 🆕 菜单权限相关
        getMenuPermissions: (apiKeyId: string) => Promise<string[]>
        refreshMenuPermissions: (apiKeyId: string) => Promise<{ success: boolean; menuPermissions?: string[]; error?: string }>
        refreshDefaultKeyPermissions: () => Promise<{ success: boolean; menuPermissions?: string[]; error?: string }>
        // 🆕 管理接口
        fetchAllApiKeys: () => Promise<{ success: boolean; data?: any[]; total?: number; error?: string }>
        fetchApiKeyDetail: (key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        createApiKey: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        updateApiKey: (key: string, data: any) => Promise<{ success: boolean; error?: string }>
        deleteApiKeyAdmin: (key: string) => Promise<{ success: boolean; error?: string }>
        revokeApiKey: (key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        reactivateApiKey: (key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        fetchPermissionConfig: (key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        fetchPermissionRegistry: () => Promise<{ success: boolean; data?: any; error?: string }>
        patchPermissionConfig: (key: string, updates: any) => Promise<{ success: boolean; error?: string }>
        fetchDatabaseConfig: (key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        updateDatabaseConfig: (key: string, config: any) => Promise<{ success: boolean; error?: string }>
      }
      dialog: {
        selectDirectory: () => Promise<string | null>
        showSaveDialog: (options: any) => Promise<{ canceled: boolean, filePath?: string }>
        showOpenDialog: (options: any) => Promise<{ canceled: boolean, filePaths: string[] }>
      }
      shell: {
        showItemInFolder: (filePath: string) => Promise<void>
        openPath: (path: string) => Promise<string>
        openWithSystemApp: (url: string, fileName: string) => Promise<{ success: boolean; path?: string; error?: string }>
        extractDoc: (url: string) => Promise<{ success: boolean; text?: string; headers?: string; footers?: string; error?: string }>
        downloadFile: (url: string, savePath: string, onProgress?: (percent: number) => void) => Promise<{ path: string, size: number }>
        calculateMD5: (filePath: string) => Promise<string>
      }
      download: {
        // 新的任务系统API
        query: (params: any) => Promise<any>
        createTask: (params: any) => Promise<string>
        getTasks: () => Promise<any[]>
        getTask: (taskId: string) => Promise<any>
        cancelTask: (taskId: string) => Promise<void>
        downloadTaskFile: (taskId: string, filePath: string) => Promise<void>
        clearCompleted: () => Promise<void>
        // 兼容旧接口
        start: (params: any) => Promise<string>
        getProgress: (taskId: string) => Promise<any>
        pause: (taskId: string) => Promise<boolean>
        resume: (taskId: string) => Promise<boolean>
        cancel: (taskId: string) => Promise<boolean>
        getHistory: () => Promise<any[]>
        clearHistory: (olderThanDays: number) => Promise<number>
      }
      dictionary: {
        setApiKey: (apiKey: string) => Promise<boolean>
        getMarkets: () => Promise<any>
        getSources: (market?: string) => Promise<any>
        getSourceDetail: (code: string) => Promise<any>
        getDecodedFormat: (code: string) => Promise<any>
        getRawFormat: (code: string) => Promise<any>
        getFields: (code: string, enabledOnly?: boolean) => Promise<any>
        search: (keyword: string) => Promise<any>
        compare: (sourceCodes: string[]) => Promise<any>
        getCode: (code: string, language: string) => Promise<any>
        previewSource: (code: string) => Promise<any>
      }
      search: {
        global: (keyword: string, limit?: number) => Promise<any>
      }
      subscription: {
        connect: (apiKey: string) => Promise<any>
        disconnect: () => Promise<any>
        getWebSocketStatus: () => Promise<any>
        createTask: (apiKey: string, config: any) => Promise<any>
        stopTask: (taskId: string) => Promise<any>
        disconnectTask: (taskId: string) => Promise<any>
        getAllTasks: () => Promise<any[]>
        getTask: (taskId: string) => Promise<any>
        onConnected: (callback: () => void) => void
        onDisconnected: (callback: () => void) => void
        onData: (callback: (event: any, data: any) => void) => void
        onError: (callback: (event: any, error: string) => void) => void
        onStats: (callback: (event: any, stats: any) => void) => void
        onSubscribed: (callback: (event: any, data: any) => void) => void
        removeListener: (channel: string, callback: any) => void
      }
      dbdict: {
        setApiKey: (apiKey: string) => Promise<boolean>
        getDatasources: () => Promise<any>
        getTables: (engine: string, database: string, params?: any) => Promise<any>
        getTableDetail: (engine: string, database: string, tableName: string) => Promise<any>
        getTableFields: (engine: string, database: string, tableName: string) => Promise<any>
        getCategories: (engine: string, database: string) => Promise<any>
        search: (keyword: string) => Promise<any>
        getStats: (engine: string, database: string) => Promise<any>
        clearCache: (engine: string, database: string) => Promise<any>
        previewTable: (engine: string, database: string, tableName: string, limit?: number, page?: number, columns?: string, filter?: string) => Promise<any>
      }
      factor: {
        setApiKey: (apiKey: string) => Promise<boolean>
        getCategories: () => Promise<any>
        getTags: (tagType?: string) => Promise<any>
        getFactorList: (params: any) => Promise<any>
        getFactorDetail: (factorId: number) => Promise<any>
        downloadFactorData: (params: any) => Promise<any>
        getFactorPerformance: (factorId: number, days?: number) => Promise<any>
        // 仓库相关（旧版）
        getMyRepos: () => Promise<any>
        getRepoFactors: (owner: string, repo: string) => Promise<any>
        getAllRepos: () => Promise<any>
        // 执行任务相关
        createJob: (params: any) => Promise<any>
        getMyJobs: (params?: any) => Promise<any>
        getJobDetail: (jobId: string) => Promise<any>
        getJobLogs: (jobId: string) => Promise<any>
        getJobResult: (jobId: string) => Promise<any>
        getAllJobs: (params?: any) => Promise<any>
        // 文件内容
        getFileContent: (owner: string, repo: string, filePath: string, ref?: string) => Promise<any>
        // 我的因子专属库
        myStatus: () => Promise<{ success: boolean; data?: { initialized: boolean; database_name: string; user_name: string }; error?: string }>
        myInit: () => Promise<{ success: boolean; data?: { database_name: string }; message?: string; error?: string }>
        // 私有数据仓库 · CH 专属库（字段为 database / factor_user，与 PG 库不同）
        myCHStatus: () => Promise<{ success: boolean; data?: { initialized: boolean; database: string; factor_user?: string }; error?: string }>
        myCHInit: () => Promise<{ success: boolean; message?: string; data?: { initialized: boolean; database: string; created: boolean }; error?: string }>
        // 私有数据仓库 · 建表
        myCHTypes: () => Promise<{ success: boolean; data?: { types: string[]; engines: string[] }; error?: string }>
        myCHTables: () => Promise<{ success: boolean; data?: { database: string; tables: { name: string; engine: string; total_rows: number }[] }; error?: string }>
        myCHCreateTable: (data: { table_name: string; columns: { name: string; type: string; comment?: string }[]; engine: string; order_by: string[]; primary_key?: string[] }) => Promise<{ success: boolean; message?: string; data?: { database: string; table: string; ddl: string }; error?: string }>
        myCHTruncateTable: (tableName: string) => Promise<{ success: boolean; message?: string; error?: string }>
        myCHDropTable: (tableName: string) => Promise<{ success: boolean; message?: string; error?: string }>
        myCHTableSchema: (tableName: string) => Promise<{ success: boolean; data?: { database: string; table: string; columns: { name: string; type: string; comment: string; in_sorting_key: boolean; in_primary_key: boolean }[] }; error?: string }>
        myCHPreviewTable: (tableName: string) => Promise<{ success: boolean; data?: { database: string; table: string; columns: string[]; rows: Record<string, any>[]; total_rows: number; limit: number }; error?: string }>
        myCHAlterTable: (data: { table_name: string; actions: { action: string; name: string; new_name?: string; type?: string; comment?: string; after?: string }[] }) => Promise<{ success: boolean; message?: string; data?: { executed: string[] }; error?: string; executed?: string[]; failed?: string }>
        // 填充数据（第三步）
        myCHFillCreateConfig: (data: any) => Promise<{ success: boolean; data?: { config_id: number }; message?: string; error?: string }>
        myCHFillListConfigs: () => Promise<{ success: boolean; data?: FillConfig[]; error?: string }>
        myCHFillDeleteConfig: (configId: number) => Promise<{ success: boolean; message?: string; error?: string }>
        myCHFillExecute: (configId: number) => Promise<{ success: boolean; data?: { task_id: string }; message?: string; error?: string }>
        myCHFillListTasks: (configId?: number) => Promise<{ success: boolean; data?: FillTask[]; error?: string }>
        myCHFillCancelTask: (taskId: string) => Promise<{ success: boolean; message?: string; error?: string }>
        myCHFillToggleSchedule: (data: { config_id: number; enabled: boolean }) => Promise<{ success: boolean; message?: string; error?: string }>
        myCategories: () => Promise<{ success: boolean; data?: any[]; error?: string }>
        myList: (params?: { category_l3_id?: number; status?: string; keyword?: string; page?: number; page_size?: number }) => Promise<{ success: boolean; data?: any; error?: string }>
        myCreate: (data: any) => Promise<{ success: boolean; data?: { factor_id: string | number; factor_code: string }; message?: string; error?: string }>
        myBatchCreate: (factors: any[]) => Promise<{ success: boolean; data?: { total: number; success_count: number; fail_count: number; results: Array<{ factor_code: string; factor_id?: string | number; success: boolean; error?: string }> }; error?: string }>
        myDetail: (factorId: string | number) => Promise<{ success: boolean; data?: any; error?: string }>
        myUpdate: (factorId: string | number, data: any) => Promise<{ success: boolean; message?: string; error?: string }>
        myDelete: (factorId: string | number) => Promise<{ success: boolean; message?: string; error?: string }>
        myBatchDelete: (factorIds: string[]) => Promise<{ success: boolean; message?: string; deleted_count?: number; requested?: number; error?: string }>
        // 分类管理
        myCategoryCreate: (level: 1 | 2 | 3, data: any) => Promise<{ success: boolean; message?: string; error?: string }>
        myCategoryUpdate: (level: 1 | 2 | 3, id: number, data: any) => Promise<{ success: boolean; message?: string; error?: string }>
        myCategoryDelete: (level: 1 | 2 | 3, id: number) => Promise<{ success: boolean; message?: string; error?: string }>
        // 标签管理
        myTags: (type?: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        myTagCreate: (data: any) => Promise<{ success: boolean; message?: string; error?: string }>
        myTagUpdate: (id: number, data: any) => Promise<{ success: boolean; message?: string; error?: string }>
        myTagDelete: (id: number) => Promise<{ success: boolean; message?: string; error?: string }>
        // 因子回测
        myBacktest: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        // 因子回测历史
        myBacktestHistory: (factorId: string | number) => Promise<{ success: boolean; data?: any; error?: string }>
        // Py文件源码（远程MinIO存储）
        selectPyFile: () => Promise<{ success: boolean; filePath?: string; fileName?: string; fileSize?: number; error?: string }>
        uploadSourceFile: (factorId: string, filePath: string) => Promise<{ success: boolean; fileName?: string; fileSize?: number; uploadedAt?: string; error?: string }>
        getSourceFile: (factorId: string, version?: number) => Promise<{ success: boolean; content?: string; fileName?: string; fileSize?: number; uploadedAt?: string; error?: string }>
        deleteSourceFile: (factorId: string, version?: number) => Promise<{ success: boolean; error?: string }>
        // 自定义股票域文件
        selectUniverseFile: () => Promise<{ success: boolean; filePath?: string; fileName?: string; fileSize?: number; error?: string }>
        uploadUniverseFile: (factorId: string, filePath: string) => Promise<{ success: boolean; fileName?: string; fileSize?: number; uploadedAt?: string; error?: string }>
        getUniverseFile: (factorId: string, version?: number) => Promise<{ success: boolean; content?: string; fileName?: string; fileSize?: number; error?: string }>
        // 版本与广场
        myVersions: (factorId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        myVersionDetail: (factorId: string, version: number) => Promise<{ success: boolean; data?: any; error?: string }>
        deleteVersion: (factorId: string, version: number) => Promise<{ success: boolean; data?: any; factor_deleted?: boolean; error?: string }>
        submitPlaza: (factorId: string, remark: string, version?: number) => Promise<{ success: boolean; data?: any; error?: string }>
        plazaCategories: () => Promise<{ success: boolean; data?: any; error?: string }>
        plazaSubmissions: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>
        plazaList: (params?: any) => Promise<{ success: boolean; data?: any; error?: string }>
        plazaDetail: (plazaId: number) => Promise<{ success: boolean; data?: any; error?: string }>
        plazaSource: (plazaId: string, version?: number) => Promise<{ success: boolean; data?: any; error?: string }>
        plazaVersions: (factorId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        // 表达式字典
        getExpressionFunctions: (category?: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getExpressionFunctionList: () => Promise<{ success: boolean; data?: any[]; error?: string }>
        syncExpressionCatalog: () => Promise<{ success: boolean; data?: { synced_count: number; source: string; message: string }; error?: string }>
      }
      backtest: {
        submit: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        getTasks: (params?: { page?: number; page_size?: number; status?: string; task_type?: string; research_mode?: string; start_date?: string; end_date?: string; sort_field?: string; sort_order?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getTaskDetail: (taskId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getTasksSummary: () => Promise<{ success: boolean; data?: any; error?: string }>
        getResult: (taskId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        cancelTask: (taskId: string) => Promise<{ success: boolean; message?: string; error?: string }>
        deleteTask: (taskId: string) => Promise<{ success: boolean; message?: string; error?: string }>
        downloadRankIC: (taskId: string, period: number) => Promise<{ success: boolean; filePath?: string; error?: string }>
        downloadLedgerAudit: (taskId: string, period: number, group: number) => Promise<{ success: boolean; filePath?: string; error?: string }>
        myFactorCollinearity: (taskId: string, topK?: number, minOverlap?: number) => Promise<{ success: boolean; data?: any; error?: string }>
        listAdmittedFactors: (admissionPool?: string) => Promise<{ success: boolean; data?: any; status?: number; error?: string }>
        getAdmittedFactorDetail: (factorId: string, admissionPool?: string) => Promise<{ success: boolean; data?: any; status?: number; error?: string }>
        listAdmittedFactorsAll: (admissionPool?: string) => Promise<{ success: boolean; data?: any; status?: number; error?: string }>
        getAdmittedFactorDetailAll: (factorId: string, admissionPool?: string) => Promise<{ success: boolean; data?: any; status?: number; error?: string }>
        getStockPools: () => Promise<{ success: boolean; data?: Array<{ id: string; name: string; description: string; start_date: string }>; error?: string }>
        getPriceTypeOptions: () => Promise<{ success: boolean; data?: { rebalance_price_types?: Array<{ value: string; label: string; description?: string; category?: string }>; buy_price_types: Array<{ value: string; label: string; description?: string; category?: string }>; sell_price_types: Array<{ value: string; label: string; description?: string; category?: string }>; benchmarks?: Array<{ value: string; label: string; description?: string }>; time_filter_presets?: Array<{ name: string; start: string; end: string; description?: string }> }; error?: string }>
        getDailyMetrics: (taskId: string, params?: { page?: number; page_size?: number; start_date?: string; end_date?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getAdmissionConfig: () => Promise<{ success: boolean; data?: { yaml: string; schema_version?: number; pools?: Array<{ pool_id: string; label?: string }> }; error?: string }>
        saveAdmissionConfig: (yaml: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getQuotaConfig: () => Promise<{ success: boolean; data?: { yaml: string; updated_at?: string; updated_by?: string }; error?: string }>
        saveQuotaConfig: (yaml: string) => Promise<{ success: boolean; data?: any; error?: string }>
        download: (taskId: string, options: { format: 'csv' | 'xlsx'; type: 'summary' | 'daily' | 'all'; period?: number }) => Promise<{ success: boolean; filePath?: string; error?: string }>
        report: (taskId: string, options: any) => Promise<{ success: boolean; filePath?: string; error?: string }>
        getFactorValues: (taskId: string, params?: { trade_date?: string; stock_code?: string; sort_by?: string; sort_order?: string; page?: number; page_size?: number }) => Promise<{ success: boolean; data?: any; error?: string }>
        getFactorValueDates: (taskId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getFactorValueStats: (taskId: string, tradeDate: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getFactorValueDistribution: (taskId: string, params: { trade_date: string; bins?: number }) => Promise<{ success: boolean; data?: any; error?: string }>
        downloadFactorValues: (taskId: string, tradeDate?: string) => Promise<{ success: boolean; filePath?: string; error?: string }>
      }
      intermediateTable: {
        status: () => Promise<{ success: boolean; data?: any; error?: string }>
        init: () => Promise<{ success: boolean; data?: any; message?: string; error?: string }>
        list: () => Promise<{ success: boolean; data?: any; error?: string }>
        create: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        delete: (tableName: string) => Promise<{ success: boolean; data?: any; error?: string }>
        update: (tableName: string, data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        setTtl: (tableName: string, ttl: string) => Promise<{ success: boolean; data?: any; error?: string }>
        build: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        buildStatus: (buildId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        dedup: () => Promise<{ success: boolean; data?: any; error?: string }>
        append: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        alter: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        dropPartition: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        truncate: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        createFromDDL: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
      }
      validatePython: (data: { code: string; requires?: string[] }) => Promise<{ success: boolean; data?: any; error?: string }>
      translate: {
        polars: (data: { code: string; context?: any }) => Promise<{ success: boolean; data?: { source: string; fallback: boolean; fallback_reason?: string | null; entry_function?: string; original_mode?: string }; error?: string }>
        clickhouse: (data: { code: string; user_name?: string; ttl?: string; workspace_db?: string }) => Promise<{ success: boolean; data?: { ddl: string; table_name?: string; source_tables?: string[]; fingerprint?: string; fallback: boolean; fallback_reason?: string | null }; error?: string }>
      }
      marketData: {
        listDefinitions: () => Promise<{ success: boolean; data?: any; error?: string }>
        getDefinition: (id: number) => Promise<{ success: boolean; data?: any; error?: string }>
        triggerSync: (id: number, body: { mode: string; from?: string; to?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        listRuns: (params?: { definition_id?: number; limit?: number }) => Promise<{ success: boolean; data?: any; error?: string }>
        calendar: (id: number, from?: string, to?: string) => Promise<{ success: boolean; data?: any; error?: string }>
        listInstances: () => Promise<{ success: boolean; data?: any; error?: string }>
        createDefinition: (body: any) => Promise<{ success: boolean; data?: any; error?: string }>
        updateDefinition: (id: number, body: any) => Promise<{ success: boolean; data?: any; error?: string }>
        deleteDefinition: (id: number) => Promise<{ success: boolean; data?: any; error?: string }>
        flushDb: (instanceId: number, db: number) => Promise<{ success: boolean; data?: any; error?: string }>
        dbStats: (instanceId: number, db: number) => Promise<{ success: boolean; data?: any; error?: string }>
        keys: (instanceId: number, params: { db: number; match?: string; cursor?: string; count?: number }) => Promise<{ success: boolean; data?: any; error?: string }>
        value: (instanceId: number, db: number, key: string) => Promise<{ success: boolean; data?: any; error?: string }>
        instanceDbs: (instanceId: number) => Promise<{ success: boolean; data?: any; error?: string }>
        sourceDatabases: (sourceType: string) => Promise<{ success: boolean; data?: any; error?: string }>
        sourceTables: (sourceType: string, database: string) => Promise<{ success: boolean; data?: any; error?: string }>
        sourceColumns: (sourceType: string, database: string, table: string) => Promise<{ success: boolean; data?: any; error?: string }>
      }
      im: {
        getToken: () => Promise<{ success: boolean; userID?: string; token?: string; expireTimeSeconds?: number; phoneNumber?: string; nickname?: string; email?: string; company?: string; error?: string }>
        searchUsers: (keyword: string, token: string) => Promise<{ success: boolean; users?: any[]; error?: string; raw?: any }>
      }
      dbPermissions: {
        listDatabases: (dbType?: string) => Promise<any>
        listTables: (dbType: string, dbName: string) => Promise<any>
        listUsers: (dbType?: string) => Promise<any>
        createUser: (body: any) => Promise<any>
        deleteUser: (username: string, dbType?: string) => Promise<any>
        changePassword: (username: string, body: any) => Promise<any>
        getUserGrants: (username: string, dbType?: string) => Promise<any>
        grantPrivileges: (username: string, body: any) => Promise<any>
        revokePrivileges: (username: string, body: any) => Promise<any>
        revokeAllPrivileges: (username: string, body: any) => Promise<any>
        batchGrant: (username: string, body: any) => Promise<any>
        listResourceGrants: (dbType: string, database: string, tables: string[]) => Promise<any>
        batchGrantUsers: (body: any) => Promise<any>
        createDatabase: (body: { db_type: string; name: string }) => Promise<any>
        dropDatabase: (dbType: string, dbName: string) => Promise<any>
        createTable: (dbType: string, dbName: string, body: any) => Promise<any>
        dropTable: (dbType: string, dbName: string, tableName: string) => Promise<any>
        moveTable: (dbType: string, dbName: string, tableName: string, body: { target_database?: string; target_table: string }) => Promise<any>
      }
      research: {
        getList: (params?: { page?: number; page_size?: number; researcher?: string; status?: string; keyword?: string; research_mode?: string; admission_pool?: string; admission_passed?: boolean; start_date?: string; end_date?: string; sort_by?: string; sort_order?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getDetail: (factorId: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getStats: (params?: { researcher?: string; status?: string; keyword?: string; research_mode?: string; admission_pool?: string; admission_passed?: boolean; start_date?: string; end_date?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getResearchers: () => Promise<{ success: boolean; researchers?: string[]; error?: string }>
        getResult: (factorId: string) => Promise<{ success: boolean; data?: any; error?: string }>
      }
      workorder: {
        getStats: () => Promise<{ success: boolean; data?: any; error?: string }>
        getMyList: (params?: { page?: number; page_size?: number; status?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getAllList: (params?: { page?: number; page_size?: number; status?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        getDetail: (id: number) => Promise<{ success: boolean; data?: any; error?: string }>
        submit: (data: any) => Promise<{ success: boolean; data?: any; error?: string }>
        updateStatus: (id: number, data: any) => Promise<{ success: boolean; error?: string }>
      }
      fund: {
        setApiKey: (apiKey: string) => Promise<boolean>
        getCustodians: () => Promise<any>
        getBrokers: () => Promise<any>
        createFund: (fundData: any) => Promise<any>
        getFundList: (params?: any) => Promise<any>
        getFundDetail: (code: string) => Promise<any>
        updateFund: (code: string, fundData: any) => Promise<any>
        deleteFund: (code: string) => Promise<any>
        liquidateFund: (code: string, liquidateDate: string, reason?: string) => Promise<any>
        restoreFund: (code: string, restoreDate: string, reason?: string) => Promise<any>
        uploadReport: (formData: any) => Promise<any>
        getReportList: (params?: any) => Promise<any>
        getReportDownloadUrl: (reportId: number) => Promise<any>
        deleteReport: (reportId: number) => Promise<any>
        createNav: (data: any) => Promise<any>
        getNavList: (params?: any) => Promise<any>
        getNavDetail: (navId: number) => Promise<any>
        updateNav: (navId: number, data: any) => Promise<any>
        deleteNav: (navId: number) => Promise<any>
        getFundNavHistory: (code: string, params?: any) => Promise<any>
        getLatestNav: (code: string) => Promise<any>
        getNavChart: (code: string, days: number) => Promise<any>
        getNavStatistics: (code: string) => Promise<any>
        createTransaction: (data: any) => Promise<any>
        getTransactionList: (params?: any) => Promise<any>
        confirmTransaction: (transId: number, data: any) => Promise<any>
        cancelTransaction: (transId: number) => Promise<any>
        getFundTransactions: (code: string, params?: any) => Promise<any>
        createCustodian: (data: any) => Promise<any>
        updateCustodian: (id: number, data: any) => Promise<any>
        deleteCustodian: (id: number) => Promise<any>
        createBroker: (data: any) => Promise<any>
        updateBroker: (id: number, data: any) => Promise<any>
        deleteBroker: (id: number) => Promise<any>
        createInvestor: (data: any) => Promise<any>
        getInvestorList: (params?: any) => Promise<any>
        getInvestorDetail: (id: number) => Promise<any>
        updateInvestor: (id: number, data: any) => Promise<any>
        deleteInvestor: (id: number) => Promise<any>
        qualifyInvestor: (id: number, data: any) => Promise<any>
        riskAssessInvestor: (id: number, data: any) => Promise<any>
        getInvestorStatistics: () => Promise<any>
      }
      account: {
        getMyMenus: () => Promise<any>
        getAllMenus: () => Promise<any>
      }
      git: {
        clone: (repoUrl: string, localPath: string, repoFullName: string) => Promise<{ success: boolean; message?: string; data?: any; error?: string }>
        pull: (localPath: string) => Promise<{ success: boolean; message?: string; error?: string }>
        push: (localPath: string) => Promise<{ success: boolean; message?: string; error?: string }>
        status: (localPath: string) => Promise<{ success: boolean; data?: Array<{ status: string; file: string; staged: boolean; type: string }>; error?: string }>
        diff: (localPath: string, filePath?: string) => Promise<{ success: boolean; data?: string; error?: string }>
        diffStaged: (localPath: string, filePath?: string) => Promise<{ success: boolean; data?: string; error?: string }>
        add: (localPath: string, files: string | string[]) => Promise<{ success: boolean; message?: string; error?: string }>
        commit: (localPath: string, message: string) => Promise<{ success: boolean; message?: string; error?: string }>
        getLocalTags: (localPath: string) => Promise<{ success: boolean; data?: string[]; error?: string }>
        tagExists: (localPath: string, tagName: string) => Promise<{ success: boolean; exists?: boolean; error?: string }>
        createTag: (localPath: string, tagName: string, message?: string) => Promise<{ success: boolean; message?: string; error?: string }>
        pushTags: (localPath: string) => Promise<{ success: boolean; message?: string; error?: string }>
        getLocalPath: (repoFullName: string) => Promise<{ success: boolean; data?: string | null; error?: string }>
        setLocalPath: (repoFullName: string, localPath: string) => Promise<{ success: boolean; error?: string }>
        removeLocalPath: (repoFullName: string) => Promise<{ success: boolean }>
        getAllLocalPaths: () => Promise<{ success: boolean; data?: Record<string, string> }>
        checkLocalStatus: (localPath: string) => Promise<{ success: boolean; data?: { isGitRepo: boolean; hasRemote: boolean; remoteUrl?: string }; error?: string }>
        initAndLink: (localPath: string, repoFullName: string, remoteUrl: string) => Promise<{ success: boolean; message?: string; steps?: string[]; error?: string }>
        getFileContent: (localPath: string, filePath: string) => Promise<{ success: boolean; data?: string; error?: string }>
        getRemoteFileContent: (localPath: string, filePath: string) => Promise<{ success: boolean; data?: string; error?: string }>
        listFiles: (dirPath: string) => Promise<{ success: boolean; data?: string[]; error?: string }>
        readGitignore: (dirPath: string) => Promise<{ success: boolean; exists: boolean; content?: string; error?: string }>
        writeGitignore: (dirPath: string, content: string) => Promise<{ success: boolean; error?: string }>
      }
      ssh: {
        testConnection: (config: { host: string; port: number; username: string; password: string }) => Promise<{ success: boolean; osType?: 'linux' | 'windows'; error?: string }>
        connect: (config: any) => Promise<{ success: boolean; id?: string; error?: string }>
        disconnect: (id: string) => Promise<{ success: boolean }>
        getStatus: (id: string) => Promise<{ success: boolean; connected?: boolean }>
        getConfigs: () => Promise<{ success: boolean; data?: any[] }>
        deleteConfig: (id: string) => Promise<{ success: boolean }>
        checkRemotePath: (id: string, remotePath: string) => Promise<{ success: boolean; exists?: boolean; isGitRepo?: boolean; error?: string }>
        execGit: (id: string, command: string) => Promise<{ success: boolean; stdout?: string; stderr?: string; error?: string }>
        gitStatus: (id: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        gitTags: (id: string) => Promise<{ success: boolean; tags?: string[]; error?: string }>
        gitCommit: (id: string, files: string[], message: string, tagName?: string) => Promise<{ success: boolean; message?: string; error?: string }>
        gitPush: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>
        gitPull: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>
        listDirectory: (config: { host: string; port: number; username: string; password: string }, path: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; data?: any[]; error?: string }>
        listFiles: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; data?: string[]; error?: string }>
        readGitignore: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; exists: boolean; content?: string; error?: string }>
        writeGitignore: (config: { host: string; port: number; username: string; password: string }, remotePath: string, content: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; error?: string }>
        initGitRepo: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows', repoFullName: string) => Promise<{ success: boolean; message?: string; error?: string }>
        checkGitRemote: (config: { host: string; port: number; username: string; password: string }, remotePath: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; hasRemote: boolean; remoteUrl?: string; error?: string }>
        setGitRemote: (config: { host: string; port: number; username: string; password: string }, remotePath: string, remoteUrl: string, osType: 'linux' | 'windows') => Promise<{ success: boolean; message?: string; error?: string }>
        openTerminal: (host: string, port: number, username: string, remotePath: string) => Promise<{ success: boolean; message?: string; sftpUrl?: string; error?: string }>
        getRepoConfig: (repoFullName: string) => Promise<{ success: boolean; data?: any }>
        saveRepoConfig: (repoFullName: string, config: any) => Promise<{ success: boolean }>
        removeRepoConfig: (repoFullName: string) => Promise<{ success: boolean }>
      }
      gitea: {
        getOrgRepos: (org: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        getUserRepos: (username: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        getUserAccessibleRepos: (org: string, username: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        getRepo: (owner: string, repo: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getBranches: (owner: string, repo: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        getTags: (owner: string, repo: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        getCommits: (owner: string, repo: string, params?: any) => Promise<{ success: boolean; data?: any[]; error?: string }>
        createRepo: (org: string, repoData: { name: string; description?: string; private?: boolean }) => Promise<{ success: boolean; data?: any; error?: string }>
        generateFromTemplate: (templateOwner: string, templateRepo: string, options: { owner: string; name: string; description?: string; private?: boolean; git_content?: boolean; topics?: boolean }) => Promise<{ success: boolean; data?: any; error?: string }>
        getRepoTree: (owner: string, repo: string, ref?: string) => Promise<{ success: boolean; data?: any; error?: string }>
        getFileContent: (owner: string, repo: string, filepath: string, ref?: string) => Promise<{ success: boolean; data?: any; error?: string }>
        putFileContent: (owner: string, repo: string, filepath: string, options: { content: string; message: string; sha?: string; branch?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        deployTemplate: (templateOwner: string, templateRepo: string, targetOwner: string, targetRepo: string, options?: { branch?: string; commitMessage?: string }) => Promise<{ success: boolean; data?: { total: number; success: number; failed: number; results: any[] }; error?: string }>
        editRepo: (owner: string, repo: string, repoData: any) => Promise<{ success: boolean; data?: any; error?: string }>
        deleteRepo: (owner: string, repo: string) => Promise<{ success: boolean; error?: string }>
        getRepoCollaborators: (owner: string, repo: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        addCollaborator: (owner: string, repo: string, username: string, permission?: string) => Promise<{ success: boolean; error?: string }>
        removeCollaborator: (owner: string, repo: string, username: string) => Promise<{ success: boolean; error?: string }>
        getOrgMembers: (org: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        // 团队管理
        getOrgTeams: (org: string) => Promise<{ success: boolean; data?: any[]; error?: string }>
        createTeam: (org: string, teamData: { name: string; description?: string; permission?: string }) => Promise<{ success: boolean; data?: any; error?: string }>
        editTeam: (teamId: number, teamData: any) => Promise<{ success: boolean; data?: any; error?: string }>
        deleteTeam: (teamId: number) => Promise<{ success: boolean; error?: string }>
        getTeamMembers: (teamId: number) => Promise<{ success: boolean; data?: any[]; error?: string }>
        addTeamMember: (teamId: number, username: string) => Promise<{ success: boolean; error?: string }>
        removeTeamMember: (teamId: number, username: string) => Promise<{ success: boolean; error?: string }>
        getAllUsers: () => Promise<{ success: boolean; data?: any[]; error?: string }>
        createUser: (userData: { username: string; email: string; password: string; full_name?: string; must_change_password?: boolean }) => Promise<{ success: boolean; data?: any; error?: string }>
        editUser: (username: string, userData: { full_name?: string; email?: string; active?: boolean; admin?: boolean }) => Promise<{ success: boolean; data?: any; error?: string }>
        deleteUser: (username: string) => Promise<{ success: boolean; error?: string }>
      }
      staticDownload: {
        createTask: (request: any, apiKey: string, datasource?: 'postgresql' | 'clickhouse' | 'clickhouse_data') => Promise<string>
        getTaskStatus: (taskId: string, apiKey: string) => Promise<any>
        downloadFile: (fileId: string, savePath: string, fileName: string, apiKey: string) => Promise<string>
      }
      updater: {
        checkForUpdates: () => Promise<any>
        downloadUpdate: () => Promise<any>
        quitAndInstall: (filePath: string) => Promise<boolean>
      }
      on: (channel: string, callback: Function) => void
      off: (channel: string, callback: Function) => void
    }
  }
}
