/*
 * @Version    : v1.0.0
 * @Author     : Wang Chao
 * @Date       : 2025-02-27
 * @desc       : 飞书插件API配置文件
 */

// 插件配置
export const PLUGIN_CONFIG = {
  // 插件基本信息
  name: 'Variations Split Plugin',
  version: '2.3.0',
  description: '飞书多维表格Variations列内容处理插件',
  
  // API配置
  api: {
    baseUrl: 'https://project.feishu.cn/',
    timeout: 30000,
    enableLogging: true,
    enableTokenCache: true,
    retryAttempts: 3,
    retryDelay: 1000
  },
  
  // 功能配置
  features: {
    enableDebugPanel: true,
    enableAutoSelection: true,
    enableBatchProcessing: true,
    enableErrorReporting: true
  },
  
  // 处理配置
  processing: {
    batchSize: 50,
    maxConcurrentRequests: 5,
    enableProgressTracking: true,
    enableDetailedLogging: true
  }
};

// API端点配置
export const API_ENDPOINTS = {
  // Base API端点
  base: {
    getActiveTable: 'base.getActiveTable',
    getTable: 'base.getTable',
    getTableList: 'base.getTableList'
  },
  
  // Project API端点（如果需要）
  project: {
    getProjectInfo: '/open_api/project/v1/projects/{project_key}',
    getWorkItemTypes: '/open_api/project/v1/projects/{project_key}/work_item_types',
    getWorkItems: '/open_api/project/v1/projects/{project_key}/work_items'
  }
};

// 错误码配置
export const ERROR_CODES = {
  // 通用错误
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  
  // API错误
  API_INIT_FAILED: 'API_INIT_FAILED',
  API_CALL_FAILED: 'API_CALL_FAILED',
  API_RESPONSE_INVALID: 'API_RESPONSE_INVALID',
  
  // 数据错误
  DATA_VALIDATION_FAILED: 'DATA_VALIDATION_FAILED',
  DATA_PARSING_FAILED: 'DATA_PARSING_FAILED',
  DATA_NOT_FOUND: 'DATA_NOT_FOUND',
  
  // 业务错误
  TABLE_NOT_FOUND: 'TABLE_NOT_FOUND',
  VIEW_NOT_FOUND: 'VIEW_NOT_FOUND',
  FIELD_NOT_FOUND: 'FIELD_NOT_FOUND',
  RECORD_NOT_FOUND: 'RECORD_NOT_FOUND'
};

// 错误消息配置
export const ERROR_MESSAGES = {
  [ERROR_CODES.UNKNOWN_ERROR]: '发生未知错误',
  [ERROR_CODES.NETWORK_ERROR]: '网络连接失败',
  [ERROR_CODES.TIMEOUT_ERROR]: '请求超时',
  [ERROR_CODES.AUTH_ERROR]: '认证失败',
  [ERROR_CODES.API_INIT_FAILED]: 'API初始化失败',
  [ERROR_CODES.API_CALL_FAILED]: 'API调用失败',
  [ERROR_CODES.API_RESPONSE_INVALID]: 'API响应无效',
  [ERROR_CODES.DATA_VALIDATION_FAILED]: '数据验证失败',
  [ERROR_CODES.DATA_PARSING_FAILED]: '数据解析失败',
  [ERROR_CODES.DATA_NOT_FOUND]: '数据未找到',
  [ERROR_CODES.TABLE_NOT_FOUND]: '表格未找到',
  [ERROR_CODES.VIEW_NOT_FOUND]: '视图未找到',
  [ERROR_CODES.FIELD_NOT_FOUND]: '字段未找到',
  [ERROR_CODES.RECORD_NOT_FOUND]: '记录未找到'
};

// 日志级别配置
export const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug'
};

// 配置验证函数
export const validateConfig = (config) => {
  const errors = [];
  
  // 验证API配置
  if (!config.api) {
    errors.push('API配置缺失');
  } else {
    if (typeof config.api.timeout !== 'number' || config.api.timeout <= 0) {
      errors.push('API超时时间配置无效');
    }
    if (typeof config.api.enableLogging !== 'boolean') {
      errors.push('API日志配置无效');
    }
  }
  
  // 验证功能配置
  if (!config.features) {
    errors.push('功能配置缺失');
  }
  
  // 验证处理配置
  if (!config.processing) {
    errors.push('处理配置缺失');
  } else {
    if (typeof config.processing.batchSize !== 'number' || config.processing.batchSize <= 0) {
      errors.push('批处理大小配置无效');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
};

// 获取默认配置
export const getDefaultConfig = () => {
  return {
    ...PLUGIN_CONFIG,
    api: {
      ...PLUGIN_CONFIG.api
    },
    features: {
      ...PLUGIN_CONFIG.features
    },
    processing: {
      ...PLUGIN_CONFIG.processing
    }
  };
};

// 合并配置
export const mergeConfig = (defaultConfig, userConfig) => {
  return {
    ...defaultConfig,
    ...userConfig,
    api: {
      ...defaultConfig.api,
      ...userConfig.api
    },
    features: {
      ...defaultConfig.features,
      ...userConfig.features
    },
    processing: {
      ...defaultConfig.processing,
      ...userConfig.processing
    }
  };
};

// 配置工具函数
export const configUtils = {
  // 获取配置值
  get: (config, path, defaultValue = null) => {
    const keys = path.split('.');
    let value = config;
    
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        return defaultValue;
      }
    }
    
    return value;
  },
  
  // 设置配置值
  set: (config, path, value) => {
    const keys = path.split('.');
    const lastKey = keys.pop();
    let current = config;
    
    for (const key of keys) {
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[lastKey] = value;
    return config;
  },
  
  // 检查配置是否存在
  has: (config, path) => {
    const keys = path.split('.');
    let current = config;
    
    for (const key of keys) {
      if (!current || typeof current !== 'object' || !(key in current)) {
        return false;
      }
      current = current[key];
    }
    
    return true;
  }
};
