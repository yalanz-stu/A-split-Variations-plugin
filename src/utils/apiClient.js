/*
 * @Version    : v1.0.0
 * @Author     : Wang Chao
 * @Date       : 2025-02-27
 * @desc       : 飞书插件API Client - 统一管理Base和Project API调用
 */

import { bitable } from '@lark-base-open/js-sdk';

// API Client配置类
export class ApiClientConfig {
  constructor(options = {}) {
    this.baseUrl = options.baseUrl || 'https://project.feishu.cn/';
    this.timeout = options.timeout || 30000;
    this.enableLogging = options.enableLogging !== false;
    this.enableTokenCache = options.enableTokenCache !== false;
    this.pluginId = options.pluginId;
    this.pluginSecret = options.pluginSecret;
  }
}

// 统一API Client类
export class FeishuApiClient {
  constructor(config = new ApiClientConfig()) {
    this.config = config;
    this.base = bitable.base;
    this.isInitialized = false;
    this.init();
  }

  // 初始化API Client
  async init() {
    try {
      console.log('🔧 [API Client] 初始化飞书API Client');
      this.validateConfig();
      await this.initBaseApi();
      this.isInitialized = true;
      console.log('✅ [API Client] API Client初始化完成');
    } catch (error) {
      console.error('❌ [API Client] 初始化失败:', error);
      throw error;
    }
  }

  // 验证配置
  validateConfig() {
    if (!this.base) {
      throw new Error('Base API未正确加载');
    }
    console.log('✅ [API Client] 配置验证通过');
  }

  // 初始化Base API
  async initBaseApi() {
    try {
      console.log('🔧 [API Client] 初始化Base API');
      const activeTable = await this.base.getActiveTable();
      console.log('✅ [API Client] Base API连接成功');
      return activeTable;
    } catch (error) {
      console.error('❌ [API Client] Base API初始化失败:', error);
      throw error;
    }
  }

  // 获取Base API实例
  getBaseApi() {
    if (!this.isInitialized) {
      throw new Error('API Client尚未初始化');
    }
    return this.base;
  }

  // 获取当前活动表格
  async getActiveTable() {
    try {
      console.log('🔍 [API Client] 获取当前活动表格');
      const table = await this.base.getActiveTable();
      console.log('✅ [API Client] 成功获取当前活动表格');
      return table;
    } catch (error) {
      console.error('❌ [API Client] 获取当前活动表格失败:', error);
      throw error;
    }
  }

  // 根据ID获取表格
  async getTable(tableId) {
    try {
      console.log('🔍 [API Client] 根据ID获取表格:', tableId);
      const table = await this.base.getTable(tableId);
      console.log('✅ [API Client] 成功获取表格');
      return table;
    } catch (error) {
      console.error('❌ [API Client] 根据ID获取表格失败:', error);
      throw error;
    }
  }

  // 获取表格列表
  async getTableList() {
    try {
      console.log('🔍 [API Client] 获取表格列表');
      const tables = await this.base.getTableList();
      console.log('✅ [API Client] 成功获取表格列表');
      return tables;
    } catch (error) {
      console.error('❌ [API Client] 获取表格列表失败:', error);
      throw error;
    }
  }

  // 获取视图列表
  async getViewList(tableId) {
    try {
      console.log('🔍 [API Client] 获取视图列表:', tableId);
      const table = await this.getTable(tableId);
      const views = await table.getViewList();
      console.log('✅ [API Client] 成功获取视图列表');
      return views;
    } catch (error) {
      console.error('❌ [API Client] 获取视图列表失败:', error);
      throw error;
    }
  }

  // 获取字段列表
  async getFieldList(tableId) {
    try {
      console.log('🔍 [API Client] 获取字段列表:', tableId);
      const table = await this.getTable(tableId);
      const fields = await table.getFieldList();
      console.log('✅ [API Client] 成功获取字段列表');
      return fields;
    } catch (error) {
      console.error('❌ [API Client] 获取字段列表失败:', error);
      throw error;
    }
  }

  // 获取记录列表
  async getRecordList(tableId, viewId = null, options = {}) {
    try {
      console.log('🔍 [API Client] 获取记录列表:', { tableId, viewId, options });
      const table = await this.getTable(tableId);
      
      let recordList;
      if (viewId) {
        const view = await table.getView(viewId);
        recordList = await view.getRecordList(options);
      } else {
        recordList = await table.getRecordList(options);
      }
      
      // 处理recordList，确保返回正确的记录数组
      let records = [];
      
      if (typeof recordList.getRecords === 'function') {
        records = await recordList.getRecords();
      } else if (typeof recordList.records === 'function') {
        records = await recordList.records();
      } else if (Array.isArray(recordList)) {
        records = recordList;
      } else if (recordList && typeof recordList === 'object') {
        if (recordList.recordIdList && Array.isArray(recordList.recordIdList)) {
          // 使用recordIdList获取实际记录
          console.log(`[API Client] 发现recordIdList，包含 ${recordList.recordIdList.length} 个记录ID`);
          
                     // 使用getRecords()方法获取所有记录
           try {
             const recordsResponse = await table.getRecords({ pageSize: 5000 });
             records = recordsResponse.records || [];
             console.log(`[API Client] 成功获取所有记录，共 ${records.length} 条`);
           } catch (recordError) {
             console.error(`[API Client] 获取记录失败:`, recordError);
             records = [];
           }
        } else if (recordList.data) {
          records = recordList.data;
        } else if (recordList.items) {
          records = recordList.items;
        } else if (recordList.records) {
          records = recordList.records;
        } else {
          records = [recordList];
        }
      }
      
      console.log('✅ [API Client] 成功获取记录列表');
      return records;
    } catch (error) {
      console.error('❌ [API Client] 获取记录列表失败:', error);
      throw error;
    }
  }

  // 更新记录
  async updateRecord(tableId, recordId, fields) {
    try {
      console.log('🔍 [API Client] 更新记录:', { tableId, recordId, fields });
      const table = await this.getTable(tableId);
      const record = await table.getRecord(recordId);
      const result = await record.set(fields);
      console.log('✅ [API Client] 成功更新记录');
      return result;
    } catch (error) {
      console.error('❌ [API Client] 更新记录失败:', error);
      throw error;
    }
  }

  // 批量更新记录
  async batchUpdateRecords(tableId, updates) {
    try {
      console.log('🔍 [API Client] 批量更新记录:', { tableId, count: updates.length });
      const table = await this.getTable(tableId);
      const results = [];
      
      for (const update of updates) {
        try {
          const record = await table.getRecord(update.recordId);
          const result = await record.set(update.fields);
          results.push({ success: true, recordId: update.recordId, result });
        } catch (error) {
          results.push({ success: false, recordId: update.recordId, error: error.message });
        }
      }
      
      console.log('✅ [API Client] 批量更新完成');
      return results;
    } catch (error) {
      console.error('❌ [API Client] 批量更新失败:', error);
      throw error;
    }
  }

  // 错误处理工具
  handleError(error, context = '') {
    const errorInfo = {
      message: error.message || '未知错误',
      code: error.code || 'UNKNOWN_ERROR',
      context: context,
      timestamp: new Date().toISOString(),
      stack: error.stack
    };
    
    console.error('❌ [API Client] 错误详情:', errorInfo);
    return errorInfo;
  }

  // 日志工具
  log(message, level = 'info') {
    if (!this.config.enableLogging) return;
    
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [API Client] ${message}`;
    
    switch (level) {
      case 'error':
        console.error(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      case 'debug':
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }
}

// 创建默认API Client实例
export const createDefaultApiClient = (config = {}) => {
  return new FeishuApiClient(new ApiClientConfig(config));
};

// 导出默认实例
export const defaultApiClient = createDefaultApiClient();

// 导出工具函数
export const apiUtils = {
  // 验证表格ID格式
  validateTableId: (tableId) => {
    return tableId && typeof tableId === 'string' && tableId.length > 0;
  },

  // 验证记录ID格式
  validateRecordId: (recordId) => {
    return recordId && typeof recordId === 'string' && recordId.length > 0;
  },

  // 验证字段ID格式
  validateFieldId: (fieldId) => {
    return fieldId && typeof fieldId === 'string' && fieldId.length > 0;
  },

  // 格式化错误信息
  formatError: (error) => {
    return {
      message: error.message || '操作失败',
      code: error.code || 'UNKNOWN_ERROR',
      details: error.details || error.stack || '',
      timestamp: new Date().toISOString()
    };
  }
};
