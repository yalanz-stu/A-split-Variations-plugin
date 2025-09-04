/*
 * @Version    : v1.00
 * @Author     : Wang Chao
 * @Date       : 2025-02-27
 * @desc       : Variations列内容读取和处理模块
 */

import { bitable } from '@lark-base-open/js-sdk';
import { 
  parseVariationsByProductType
} from './variationsParser.js';

const base = bitable.base;

// 读取单元格内容的函数
export async function readCellContents(table, recordId, fieldMetaList) {
  const cellData = {
    recordId: recordId,
    cells: []
  };
  
  // 读取每个字段的单元格内容
  for (const fieldMeta of fieldMetaList) {
    try {
      const cellValue = await table.getCellValue(fieldMeta.id, recordId);
      
      let displayValue = '';
      if (cellValue && Array.isArray(cellValue) && cellValue.length > 0) {
        // 处理多值单元格
        displayValue = cellValue.map(item => {
          if (typeof item === 'object' && item.text) {
            return item.text;
          }
          return String(item);
        }).join(', ');
      } else if (cellValue) {
        // 处理单值单元格
        if (typeof cellValue === 'object' && cellValue.text) {
          displayValue = cellValue.text;
        } else {
          displayValue = String(cellValue);
        }
      }
      
      cellData.cells.push({
        fieldName: fieldMeta.name,
        fieldId: fieldMeta.id,
        fieldType: fieldMeta.type,
        value: displayValue,
        rawValue: cellValue
      });
      
    } catch (error) {
      console.warn(`读取字段 ${fieldMeta.name} 失败: ${error.message}`);
      cellData.cells.push({
        fieldName: fieldMeta.name,
        fieldId: fieldMeta.id,
        fieldType: fieldMeta.type,
        value: `读取失败: ${error.message}`,
        rawValue: null
      });
    }
  }
  
  return cellData;
}

// 从单元格数据中获取产品名称
export function getProductNameFromCells(cellData) {
  const productNameFields = ['品名', '产品名称', 'Product Name', 'Name', '产品', '商品名称', '商品名'];
  
  for (const fieldName of productNameFields) {
    const cell = cellData.cells.find(c => c.fieldName === fieldName);
    if (cell && cell.value && cell.value.trim()) {
      return cell.value.trim();
    }
  }
  
  return null;
}

// 从单元格数据中获取Variations内容
export function getVariationsContentFromCells(cellData) {
  const variationsFields = ['Variations', '变体', '规格', '变体信息', '规格信息', '产品规格'];
  
  for (const fieldName of variationsFields) {
    const cell = cellData.cells.find(c => c.fieldName === fieldName);
    if (cell && cell.value && cell.value.trim()) {
      return cell.value.trim();
    }
  }
  
  return null;
}

















// 获取数据表信息
export async function getTableInfo(databaseId) {
  try {
    const table = await base.getTable(databaseId);
    const fieldMetaList = await table.getFieldMetaList();
    const recordsResponse = await table.getRecords({ pageSize: 5000 });
    const records = recordsResponse.records || [];
    
    return {
      tableId: databaseId,
      fieldCount: fieldMetaList.length,
      recordCount: records.length,
      hasRecords: records.length > 0,
      fieldNames: fieldMetaList.map(field => field.name)
    };
  } catch (error) {
    console.error('获取数据表信息失败:', error);
    return null;
  }
}

// 验证数据表是否适合处理
export async function validateTableForProcessing(databaseId) {
  try {
    const table = await base.getTable(databaseId);
    const fieldMetaList = await table.getFieldMetaList();
    
    if (!fieldMetaList || fieldMetaList.length === 0) {
      return { valid: false, message: '数据表中没有字段' };
    }
    
    // 检查是否有必要的列
    const fieldNames = fieldMetaList.map(field => field.name);
    const hasProductName = fieldNames.some(name => 
      ['品名', '产品名称', 'Product Name', 'Name', '产品', '商品名称', '商品名'].includes(name)
    );
    const hasVariations = fieldNames.some(name => 
      ['Variations', '变体', '规格', '变体信息', '规格信息', '产品规格'].includes(name)
    );
    
    if (!hasProductName) {
      return { valid: false, message: '数据表中缺少产品名称列（需要：品名、产品名称、Product Name、Name、产品、商品名称、商品名 其中之一）' };
    }
    
    if (!hasVariations) {
      return { valid: false, message: '数据表中缺少Variations列（需要：Variations、变体、规格、变体信息、规格信息、产品规格 其中之一）' };
    }
    
    return { valid: true, message: '数据表验证通过' };
  } catch (error) {
    console.error('验证数据表失败:', error);
    return { valid: false, message: `验证失败: ${error.message}` };
  }
}

// 获取处理进度
export function getProcessProgress(current, total) {
  if (total === 0) return 0;
  return Math.round((current / total) * 100);
}

// 格式化处理时间
export function formatProcessTime(milliseconds) {
  if (milliseconds < 1000) {
    return `${milliseconds}ms`;
  } else if (milliseconds < 60000) {
    return `${(milliseconds / 1000).toFixed(1)}s`;
  } else {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = ((milliseconds % 60000) / 1000).toFixed(1);
    return `${minutes}m ${seconds}s`;
  }
}
