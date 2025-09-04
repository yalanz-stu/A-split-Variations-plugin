/*
 * @Version    : v1.0.0
 * @Author     : Wang Chao
 * @Date       : 2025-02-27
 * @desc       : API Client使用示例
 */

import { FeishuApiClient, createDefaultApiClient, apiUtils } from './apiClient.js';
import { PLUGIN_CONFIG, getDefaultConfig, mergeConfig } from './apiConfig.js';

// 示例1: 使用默认API Client
export const useDefaultApiClient = async () => {
  try {
    console.log('🚀 使用默认API Client');
    
    // 获取默认API Client实例
    const apiClient = createDefaultApiClient();
    
    // 等待初始化完成
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 获取当前活动表格
    const activeTable = await apiClient.getActiveTable();
    console.log('✅ 当前活动表格:', activeTable);
    
    // 获取表格列表
    const tableList = await apiClient.getTableList();
    console.log('✅ 表格列表:', tableList);
    
    return { activeTable, tableList };
  } catch (error) {
    console.error('❌ 使用默认API Client失败:', error);
    throw error;
  }
};

// 示例2: 创建自定义配置的API Client
export const useCustomApiClient = async (customConfig = {}) => {
  try {
    console.log('🚀 创建自定义API Client');
    
    // 合并默认配置和自定义配置
    const config = mergeConfig(getDefaultConfig(), customConfig);
    
    // 创建API Client
    const apiClient = new FeishuApiClient(config);
    
    // 等待初始化完成
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return apiClient;
  } catch (error) {
    console.error('❌ 创建自定义API Client失败:', error);
    throw error;
  }
};

// 示例3: 获取表格和视图信息
export const getTableAndViewInfo = async (tableId = null) => {
  try {
    console.log('🚀 获取表格和视图信息');
    
    const apiClient = createDefaultApiClient();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let table;
    if (tableId) {
      table = await apiClient.getTable(tableId);
    } else {
      table = await apiClient.getActiveTable();
    }
    
    // 获取视图列表
    const views = await apiClient.getViewList(table.id);
    
    // 获取字段列表
    const fields = await apiClient.getFieldList(table.id);
    
    return {
      table,
      views,
      fields
    };
  } catch (error) {
    console.error('❌ 获取表格和视图信息失败:', error);
    throw error;
  }
};

// 示例4: 批量处理记录
export const batchProcessRecords = async (tableId, processor) => {
  try {
    console.log('🚀 批量处理记录');
    
    const apiClient = createDefaultApiClient();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 获取记录列表
    const records = await apiClient.getRecordList(tableId);
    
    console.log(`📊 开始处理 ${records.length} 条记录`);
    
    // 批量处理记录
    const updates = [];
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const processedData = await processor(record, i);
      
      if (processedData) {
        updates.push({
          recordId: record.id,
          fields: processedData
        });
      }
    }
    
    // 批量更新
    if (updates.length > 0) {
      const results = await apiClient.batchUpdateRecords(tableId, updates);
      console.log('✅ 批量更新完成:', results);
      return results;
    }
    
    return [];
  } catch (error) {
    console.error('❌ 批量处理记录失败:', error);
    throw error;
  }
};

// 示例5: 错误处理和重试机制
export const robustApiCall = async (apiCall, maxRetries = 3) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 尝试第 ${attempt} 次调用`);
      return await apiCall();
    } catch (error) {
      lastError = error;
      console.warn(`⚠️ 第 ${attempt} 次调用失败:`, error.message);
      
      if (attempt < maxRetries) {
        // 等待一段时间后重试
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }
  
  throw lastError;
};

// 示例6: 集成到Variations处理流程
export const integrateWithVariationsProcessor = async (tableId, viewId = null) => {
  try {
    console.log('🚀 集成Variations处理流程');
    
    const apiClient = createDefaultApiClient();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 获取记录列表
    const records = await apiClient.getRecordList(tableId, viewId);
    
    console.log(`📊 获取到 ${records.length} 条记录`);
    
    // 处理每条记录
    const processedRecords = [];
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      
      try {
        // 这里可以集成您的Variations处理逻辑
        const processedData = await processVariationsRecord(record, i);
        
        if (processedData) {
          processedRecords.push({
            recordId: record.id,
            fields: processedData,
            index: i
          });
        }
      } catch (error) {
        console.error(`❌ 处理记录 ${i} 失败:`, error);
      }
    }
    
    // 批量更新处理后的数据
    if (processedRecords.length > 0) {
      const results = await apiClient.batchUpdateRecords(tableId, processedRecords);
      console.log('✅ Variations处理完成:', results);
      return results;
    }
    
    return [];
  } catch (error) {
    console.error('❌ 集成Variations处理流程失败:', error);
    throw error;
  }
};

// 示例7: 监控和日志记录
export const monitoredApiCall = async (apiCall, context = '') => {
  const startTime = Date.now();
  
  try {
    console.log(`🔄 [${context}] 开始API调用`);
    const result = await apiCall();
    const duration = Date.now() - startTime;
    
    console.log(`✅ [${context}] API调用成功，耗时: ${duration}ms`);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ [${context}] API调用失败，耗时: ${duration}ms`, error);
    throw error;
  }
};

// 辅助函数：处理Variations记录（示例）
const processVariationsRecord = async (record, index) => {
  // 这里应该集成您的实际Variations处理逻辑
  // 例如：解析Variations列内容，提取产品信息等
  
  console.log(`🔍 处理记录 ${index}:`, record.id);
  
  // 示例：检查记录是否有fields
  if (!record.fields || !Array.isArray(record.fields)) {
    console.warn(`⚠️ 记录 ${index} 缺少fields数据`);
    return null;
  }
  
  // 这里添加您的处理逻辑
  // 返回需要更新的字段数据
  return null;
};

// 导出所有示例函数
export const apiClientExamples = {
  useDefaultApiClient,
  useCustomApiClient,
  getTableAndViewInfo,
  batchProcessRecords,
  robustApiCall,
  integrateWithVariationsProcessor,
  monitoredApiCall
};
