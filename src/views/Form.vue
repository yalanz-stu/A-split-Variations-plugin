<!--
 * @Version    : v1.00
 * @Author     : itchaox
 * @Date       : 2023-09-26 15:10
 * @LastAuthor : Wang Chao
 * @LastTime   : 2025-02-27 06:39
 * @desc       : 主要页面
-->
<script setup>
  import { bitable } from '@lark-base-open/js-sdk';

  // 国际化
  import { useI18n } from 'vue-i18n';
  const { t } = useI18n();

  // 导入Variations解析工具
  import { 
    parseVariationsByProductType
  } from '../utils/variationsParser.js';

  // 导入Variations处理工具
  import { 
    validateTableForProcessing,
    getTableInfo,
    readCellContents,
    getProductNameFromCells,
    getVariationsContentFromCells
  } from '../utils/variationsProcessor.js';



  // 选择模式 cell 单元格; field 字段; database 数据表
  const selectModel = ref('cell');

  const databaseList = ref();
  const databaseId = ref();
  const viewList = ref();
  const viewId = ref();

  const base = bitable.base;

  // 当前点击字段id
  const currentFieldId = ref();
  const recordId = ref();

  const currentValue = ref();

  // 新增列和处理状态
  const isAddingColumns = ref(false);
  const isProcessingVariations = ref(false);
  const operationMessage = ref('');

  // 需要新增的二十一列配置（包含狗牌-材料）
  const newColumns = [
    { name: '硬壳本-封面颜色', type: 1 }, // 文本类型
    { name: '硬壳本-内页', type: 1 },
    { name: '硬壳本-个性化', type: 1 },
    { name: '名字项链-尺寸', type: 1 },
    { name: '名字项链-颜色', type: 1 },
    { name: '名字项链-挂件类型', type: 1 },
    { name: '名字项链-个性化', type: 1 },
    { name: '狗牌-尺寸', type: 1 },
    { name: '狗牌-字体', type: 1 },
    { name: '狗牌-材料', type: 1 },
    { name: '狗牌-颜色', type: 1 },
    { name: '狗牌-设计', type: 1 },
    { name: '狗牌-盘数', type: 1 },
    { name: '狗牌-个性化', type: 1 },
    { name: '骨灰项链-雕刻面', type: 1 },
    { name: '骨灰项链-颜色', type: 1 },
    { name: '骨灰项链-个性化', type: 1 },
    { name: '十字架项链-链长', type: 1 },
    { name: '十字架项链-颜色', type: 1 },
    { name: '十字架项链-雕刻面', type: 1 },
    { name: '十字架项链-个性化', type: 1 }
  ];



  onMounted(async () => {
    try {
      // 获取数据表列表
    databaseList.value = await base.getTableMetaList();
      
      // 获取当前页面的选择信息
      const selection = await base.getSelection();
      console.log('🔍 当前页面选择信息:', selection);
      
      // 如果当前页面有选中的表格，则自动选择
      if (selection && selection.tableId) {
        databaseId.value = selection.tableId;
        console.log('✅ 自动选择当前表格:', selection.tableId);
        
        // 获取当前表格的视图列表
        const table = await base.getTable(selection.tableId);
        viewList.value = await table.getViewMetaList();
        
        // 如果当前页面有选中的视图，则自动选择
        if (selection.viewId) {
          viewId.value = selection.viewId;
          console.log('✅ 自动选择当前视图:', selection.viewId);
        } else if (viewList.value && viewList.value.length > 0) {
          // 否则选择第一个视图
          viewId.value = viewList.value[0].id;
          console.log('✅ 自动选择第一个视图:', viewList.value[0].id);
        }
      } else {
        console.log('⚠️ 当前页面没有选中的表格');
      }
    } catch (error) {
      console.error('❌ 初始化时获取当前页面信息失败:', error);
    }
  });

  // 切换数据表, 默认选择第一个视图
  async function databaseChange() {
    if (selectModel.value === 'field') {
      const table = await base.getTable(databaseId.value);
      viewList.value = await table.getViewMetaList();
      viewId.value = viewList.value[0]?.id;
    }
  }

  // 切换选择模式时,重置选择
  watch(selectModel, async (newValue, oldValue) => {
    if (newValue === 'cell') return;
    // 单列和数据表模式，默认选中当前数据表和当前视图

    const selection = await base.getSelection();
    databaseId.value = selection.tableId;

    if (newValue === 'field') {
      viewId.value = '';

      const table = await base.getTable(databaseId.value);
      viewList.value = await table.getViewMetaList();
      viewId.value = selection.viewId;
    }
  });

  // 数据表修改后，自动获取视图列表
  watchEffect(async () => {
    if (databaseId.value) {
      try {
    const table = await base.getTable(databaseId.value);
    viewList.value = await table.getViewMetaList();
        
        // 如果当前没有选择视图，则选择第一个视图
        if (!viewId.value && viewList.value && viewList.value.length > 0) {
          viewId.value = viewList.value[0].id;
          console.log('✅ 自动选择第一个视图:', viewList.value[0].id);
        }
      } catch (error) {
        console.error('❌ 获取视图列表失败:', error);
      }
    }
  });

  // 新增二十一列到表格
  async function addNewColumns() {
    if (!databaseId.value) {
      operationMessage.value = '请先选择一个数据表';
      return;
    }

    try {
      isAddingColumns.value = true;
      operationMessage.value = '正在添加新列...';
      
      const table = await base.getTable(databaseId.value);
      
      // 批量添加新列
      for (let i = 0; i < newColumns.length; i++) {
        const column = newColumns[i];
        try {
          await table.addField({
            name: column.name,
            type: column.type
          });
          
          // 更新进度信息
          operationMessage.value = `正在添加第 ${i + 1}/${newColumns.length} 列: ${column.name}`;
          
          // 添加小延迟避免API限制
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`添加列 ${column.name} 失败:`, error);
          operationMessage.value = `添加列 ${column.name} 失败: ${error.message}`;
          return;
        }
      }
      
      operationMessage.value = '成功添加所有二十一列！';
      
    } catch (error) {
      console.error('添加列失败:', error);
      operationMessage.value = `添加列失败: ${error.message}`;
    } finally {
      isAddingColumns.value = false;
    }
  }

    // 调试相关状态
  const showDebugPanel = ref(false);
  const debugVariationsText = ref('');
  const debugProductType = ref('硬壳本');
  const debugResult = ref('');
  const debugLogs = ref([]);

  // 读取Variations调试相关状态
  const showReadDebugPanel = ref(false);
  const readDebugResult = ref('');
  const readDebugLogs = ref([]);
  const readDebugProgress = ref(0);
  const readDebugTotal = ref(0);
  const debugActiveTab = ref('parse');

  // API调用测试调试相关状态
  const showReadTestDebugPanel = ref(false);
  const readTestDebugResult = ref('');
  const readTestDebugLogs = ref([]);
  const readTestDebugProgress = ref(0);
  const readTestDebugTotal = ref(0);
  const readTestDebugData = ref([]);

  // 添加调试日志
  function addDebugLog(message, type = 'info') {
    debugLogs.value.push({
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    });
    // 保持最多100条日志
    if (debugLogs.value.length > 100) {
      debugLogs.value.shift();
    }
  }

  // 添加API调用测试调试日志
  function addReadTestDebugLog(message, type = 'info') {
    readTestDebugLogs.value.push({
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    });
    // 保持最多100条日志
    if (readTestDebugLogs.value.length > 100) {
      readTestDebugLogs.value.shift();
    }
  }

  // 调试解析功能
  function debugParseVariations() {
    if (!debugVariationsText.value.trim()) {
      addDebugLog('请输入Variations内容', 'error');
      return;
    }

    try {
      addDebugLog(`开始调试解析产品 [${debugProductType.value}] 的Variations内容`);
      addDebugLog(`输入内容: ${debugVariationsText.value}`);
      
      const result = parseVariationsByProductType(debugVariationsText.value, debugProductType.value);
      
      debugResult.value = JSON.stringify(result, null, 2);
      addDebugLog('解析完成', 'success');
      addDebugLog(`解析结果: ${JSON.stringify(result)}`);
      
        } catch (error) {
      addDebugLog(`解析失败: ${error.message}`, 'error');
      debugResult.value = `解析失败: ${error.message}`;
    }
  }

  // 清空调试日志
  function clearDebugLogs() {
    debugLogs.value = [];
    debugResult.value = '';
  }

  // 加载示例数据
  function loadDebugSampleData() {
    const sampleData = {
      '硬壳本': "Color: Blue, Inner Pages: 100 pages, Personalization: Custom text here",
      '名字项链': "Size & Color: 16'' GOLD, Pendant Type: Heart, Personalization: John",
      '狗牌': "Size: 2.5\", Font: Arial, Material: Stainless Steel, Color: Silver, Design: Classic, Number of Discs: 1, Personalization: Max",
      '骨灰项链': "Engraving: In Loving Memory, Color: Gold, Personalization: Forever in our hearts",
      '十字架项链': "Chain Length & Color: 18'' Silver, Engraving Sides: Front & Back, Personalization: Faith"
    };
    
    debugVariationsText.value = sampleData[debugProductType.value] || '';
  }

  // 添加读取调试日志
  function addReadDebugLog(message, type = 'info') {
    readDebugLogs.value.push({
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    });
    // 保持最多100条日志
    if (readDebugLogs.value.length > 100) {
      readDebugLogs.value.shift();
    }
  }

  // 清空读取调试日志
  function clearReadDebugLogs() {
    readDebugLogs.value = [];
    readDebugResult.value = '';
    readDebugProgress.value = 0;
    readDebugTotal.value = 0;
  }



  // 获取表信息功能
  async function debugGetTableInfo() {
    if (!databaseId.value) {
      addReadDebugLog('请先选择一个数据表', 'error');
      return;
    }

    try {
      addReadDebugLog('开始获取数据表信息');
      addReadDebugLog(`数据库ID: ${databaseId.value}`);
      
      const tableInfo = await getTableInfo(databaseId.value);
      
      if (tableInfo) {
        addReadDebugLog('获取表信息成功', 'success');
        addReadDebugLog(`字段数量: ${tableInfo.fieldCount}`, 'info');
        addReadDebugLog(`记录数量: ${tableInfo.recordCount}`, 'info');
        addReadDebugLog(`是否有记录: ${tableInfo.hasRecords}`, 'info');
        addReadDebugLog(`字段列表: ${tableInfo.fieldNames.join(', ')}`, 'info');
      } else {
        addReadDebugLog('获取表信息失败', 'error');
      }
      
      readDebugResult.value = JSON.stringify(tableInfo, null, 2);
      
    } catch (error) {
      addReadDebugLog(`获取表信息失败: ${error.message}`, 'error');
      readDebugResult.value = `获取表信息失败: ${error.message}`;
    }
  }

  // 清空API调用测试调试日志
  function clearReadTestDebugLogs() {
    readTestDebugLogs.value = [];
    readTestDebugResult.value = '';
    readTestDebugProgress.value = 0;
    readTestDebugTotal.value = 0;
    readTestDebugData.value = [];
  }

  // 读取每行记录的Variations内容和对应的品名
  async function debugReadTestVariations() {
    if (!databaseId.value) {
      addReadTestDebugLog('请先选择一个数据表', 'error');
      return;
    }

    try {
      addReadTestDebugLog('🚀 开始读取每行记录的Variations内容和品名');
      addReadTestDebugLog(`📋 数据库ID: ${databaseId.value}`);
      
      // 获取表格和字段信息
      const table = await base.getTable(databaseId.value);
      addReadTestDebugLog(`✅ 成功获取表格: ${table.name}`, 'success');
      
      const fieldMetaList = await table.getFieldMetaList();
      addReadTestDebugLog(`✅ 成功获取字段列表，共 ${fieldMetaList.length} 个字段`, 'success');
      
      // 获取记录
      const recordsResponse = await table.getRecords({ pageSize: 5000 });
      const records = recordsResponse.records || [];
      addReadTestDebugLog(`✅ 成功获取记录，共 ${records.length} 条`, 'success');
      
      if (records.length === 0) {
        addReadTestDebugLog('⚠️ 数据表中没有记录', 'warning');
        return;
      }
      
      // 清空之前的数据
      readTestDebugData.value = [];
      
      // 读取每条记录的Variations内容和品名
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const recordId = record.recordId || record.id;
        
        addReadTestDebugLog(`🔍 正在读取第 ${i + 1} 条记录 (ID: ${recordId})`, 'info');
        
        try {
          // 读取单元格内容
          const cellData = await readCellContents(table, recordId, fieldMetaList);
          
          // 从单元格数据中获取产品名称和Variations内容
          const productName = getProductNameFromCells(cellData);
          const variationsContent = getVariationsContentFromCells(cellData);
          
          // 创建记录数据
          const recordData = {
            recordIndex: i + 1,
            recordId: recordId,
            timestamp: new Date().toISOString(),
            productName: productName || '未找到',
            variationsContent: variationsContent || '未找到',
            hasProductName: !!productName,
            hasVariationsContent: !!variationsContent,
            cellCount: cellData.cells.length
          };
          
          readTestDebugData.value.push(recordData);
          
          // 输出结果
          if (productName && variationsContent) {
            addReadTestDebugLog(`✅ 第 ${i + 1} 条记录: 品名="${productName}", Variations="${variationsContent.substring(0, 100)}${variationsContent.length > 100 ? '...' : ''}"`, 'success');
          } else if (productName) {
            addReadTestDebugLog(`⚠️ 第 ${i + 1} 条记录: 品名="${productName}", Variations=未找到`, 'warning');
          } else if (variationsContent) {
            addReadTestDebugLog(`⚠️ 第 ${i + 1} 条记录: 品名=未找到, Variations="${variationsContent.substring(0, 100)}${variationsContent.length > 100 ? '...' : ''}"`, 'warning');
          } else {
            addReadTestDebugLog(`❌ 第 ${i + 1} 条记录: 品名=未找到, Variations=未找到`, 'error');
          }
          
        } catch (recordError) {
          addReadTestDebugLog(`❌ 第 ${i + 1} 条记录读取失败: ${recordError.message}`, 'error');
          
          // 添加错误记录
          readTestDebugData.value.push({
            recordIndex: i + 1,
            recordId: recordId,
            timestamp: new Date().toISOString(),
            productName: '读取失败',
            variationsContent: '读取失败',
            hasProductName: false,
            hasVariationsContent: false,
            cellCount: 0,
            error: recordError.message
          });
        }
        
        // 添加延迟避免API限制
        if (i < records.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
      
      // 统计结果
      const totalRecords = readTestDebugData.value.length;
      const successRecords = readTestDebugData.value.filter(r => r.hasProductName && r.hasVariationsContent).length;
      const partialRecords = readTestDebugData.value.filter(r => r.hasProductName || r.hasVariationsContent).length - successRecords;
      const failedRecords = totalRecords - successRecords - partialRecords;
      
      addReadTestDebugLog(`🎉 读取完成！统计结果:`, 'success');
      addReadTestDebugLog(`  📊 总记录数: ${totalRecords}`, 'info');
      addReadTestDebugLog(`  ✅ 完整记录: ${successRecords} (品名+Variations)`, 'success');
      addReadTestDebugLog(`  ⚠️ 部分记录: ${partialRecords} (只有品名或Variations)`, 'warning');
      addReadTestDebugLog(`  ❌ 失败记录: ${failedRecords} (都未找到)`, 'error');
      
    } catch (error) {
      addReadTestDebugLog(`❌ 读取过程中发生错误: ${error.message}`, 'error');
      addReadTestDebugLog(`  🔍 错误详情: ${error.stack || '无堆栈信息'}`, 'error');
    }
  }



  // 读取单元格内容的函数
  async function debugReadCellContents() {
    if (!databaseId.value) {
      addReadTestDebugLog('请先选择一个数据表', 'error');
      return;
    }

    try {
      addReadTestDebugLog('🔍 开始读取单元格内容...');
      
      const table = await base.getTable(databaseId.value);
      addReadTestDebugLog(`✅ 成功获取表格: ${table.name || '未知表格'}`);
      
      // 获取字段列表
      const fieldMetaList = await table.getFieldMetaList();
      addReadTestDebugLog(`📋 获取到 ${fieldMetaList.length} 个字段`);
      
      // 获取记录列表
      const recordsResponse = await table.getRecords({ pageSize: 5000 });
      const records = recordsResponse.records || [];
      addReadTestDebugLog(`📄 获取到 ${records.length} 条记录`);
      
      // 清空之前的数据
      readTestDebugData.value = [];
      
      // 读取每条记录的每个单元格内容
      for (let i = 0; i < Math.min(records.length, 10); i++) { // 限制前10条记录
        const record = records[i];
        const recordId = record.recordId || record.id;
        
        addReadTestDebugLog(`🔍 正在读取第 ${i + 1} 条记录 (ID: ${recordId})`);
        
        const cellData = {
          recordIndex: i + 1,
          recordId: recordId,
          timestamp: new Date().toISOString(),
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
            
            addReadTestDebugLog(`  📝 ${fieldMeta.name}: ${displayValue.substring(0, 50)}${displayValue.length > 50 ? '...' : ''}`, 'info');
            
    } catch (error) {
            addReadTestDebugLog(`  ❌ 读取字段 ${fieldMeta.name} 失败: ${error.message}`, 'error');
            cellData.cells.push({
              fieldName: fieldMeta.name,
              fieldId: fieldMeta.id,
              fieldType: fieldMeta.type,
              value: `读取失败: ${error.message}`,
              rawValue: null
            });
          }
        }
        
        readTestDebugData.value.push(cellData);
        addReadTestDebugLog(`✅ 第 ${i + 1} 条记录读取完成`, 'success');
        
        // 添加延迟避免API限制
        if (i < Math.min(records.length, 10) - 1) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
      
      addReadTestDebugLog(`🎉 单元格内容读取完成！共读取 ${readTestDebugData.value.length} 条记录`, 'success');
      
    } catch (error) {
      addReadTestDebugLog(`❌ 读取单元格内容失败: ${error.message}`, 'error');
      addReadTestDebugLog(`  🔍 错误详情: ${error.stack || '无堆栈信息'}`, 'error');
    }
  }

  // 处理Variations列内容的函数
  async function handleProcessVariationsContent() {
    if (!databaseId.value) {
      operationMessage.value = '❌ 请先选择一个数据表';
      return;
    }

    try {
      isProcessingVariations.value = true;
      operationMessage.value = '🚀 开始处理Variations列内容...';
      
      // 获取表格和字段信息
      const table = await base.getTable(databaseId.value);
      operationMessage.value = `✅ 成功获取表格: ${table.name}`;
      
      const fieldMetaList = await table.getFieldMetaList();
      operationMessage.value = `✅ 成功获取字段列表，共 ${fieldMetaList.length} 个字段`;
      
      // 获取记录
      const recordsResponse = await table.getRecords({ pageSize: 5000 });
      const records = recordsResponse.records || [];
      operationMessage.value = `✅ 成功获取记录，共 ${records.length} 条`;
      
      if (records.length === 0) {
        operationMessage.value = '⚠️ 数据表中没有记录，无需处理';
        return;
      }
      
      // 处理统计
      let processedCount = 0;
      let skippedCount = 0;
      let errorCount = 0;
      
      // 处理每条记录
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const recordId = record.recordId || record.id;
        
        operationMessage.value = `🔍 正在处理第 ${i + 1}/${records.length} 条记录 (ID: ${recordId})`;
        
        try {
          // 读取单元格内容
          const cellData = await readCellContents(table, recordId, fieldMetaList);
          
          // 从单元格数据中获取产品名称和Variations内容
          const productName = getProductNameFromCells(cellData);
          const variationsContent = getVariationsContentFromCells(cellData);
          
          if (productName && variationsContent) {
            try {
              // 解析Variations内容
              const parsedData = parseVariationsByProductType(variationsContent, productName);
              
              // 更新记录中的新列
              let updateSuccessCount = 0;
              if (parsedData && typeof parsedData === 'object') {
              for (const [columnName, value] of Object.entries(parsedData)) {
                try {
                    // 通过字段名获取字段对象
                    const targetField = fieldMetaList.find(f => f.name === columnName);
                    
                    if (targetField) {
                      await table.setCellValue(targetField.id, recordId, value);
                    updateSuccessCount++;
                  } else {
                      console.warn(`字段 ${columnName} 不存在，跳过更新`);
                  }
                } catch (updateError) {
                  console.error(`更新字段 ${columnName} 失败:`, updateError);
                  }
                }
              }
              
              if (updateSuccessCount > 0) {
                processedCount++;
                operationMessage.value = `✅ 第 ${i + 1} 条记录处理成功 (已更新${updateSuccessCount}个字段)`;
              } else {
                skippedCount++;
                operationMessage.value = `⚠️ 第 ${i + 1} 条记录解析成功但无字段更新`;
              }
              
            } catch (parseError) {
              errorCount++;
              operationMessage.value = `❌ 第 ${i + 1} 条记录解析失败: ${parseError.message}`;
            }
          } else {
            skippedCount++;
            let missingInfo = [];
            if (!productName) missingInfo.push('产品名称');
            if (!variationsContent) missingInfo.push('Variations内容');
            operationMessage.value = `⚠️ 第 ${i + 1} 条记录缺少必要数据: ${missingInfo.join(', ')}`;
          }
          
        } catch (recordError) {
          errorCount++;
          operationMessage.value = `❌ 第 ${i + 1} 条记录处理失败: ${recordError.message}`;
        }
        
        // 添加延迟避免API限制
        if (i < records.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      // 最终结果
      const finalMessage = `🎉 处理完成！成功处理 ${processedCount} 条记录，跳过 ${skippedCount} 条记录，错误 ${errorCount} 条记录`;
      operationMessage.value = finalMessage;
      
      console.log('处理结果:', {
        processed: processedCount,
        skipped: skippedCount,
        errors: errorCount,
        total: records.length
      });
      
    } catch (error) {
      console.error('处理Variations列内容失败:', error);
      operationMessage.value = `❌ 处理失败: ${error.message}`;
    } finally {
      isProcessingVariations.value = false;
    }
  }

  base.onSelectionChange(async (event) => {
    // 获取点击的字段id和记录id
    currentFieldId.value = event.data.fieldId;
    recordId.value = event.data.recordId;

    // 获取当前数据表和视图
    databaseId.value = event.data.tableId;
    viewId.value = event.data.viewId;

    // FIXME 数据表切换后，视图自动切换

    const table = await base.getActiveTable();
    if (currentFieldId.value && recordId.value) {
      // 修改当前数据
      let data = await table.getCellValue(currentFieldId.value, recordId.value);
      if (data && data[0].text !== currentValue.value) {
        currentValue.value = data[0].text;
      }
    }
  });
</script>

<template>
  <div class="main">
    <div class="label">
      <div class="text">{{ $t('label.base') }}</div>
      <el-select
        v-model="databaseId"
        :placeholder="$t('placeholder.base')"
        @change="databaseChange"
        popper-class="selectStyle"
      >
        <el-option
          v-for="item in databaseList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </div>

    <div class="label">
      <div class="text">{{ $t('label.view') }}</div>
      <el-select
        v-model="viewId"
        :placeholder="$t('placeholder.view')"
        popper-class="selectStyle"
      >
        <el-option
          v-for="item in viewList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </div>

    <!-- 功能操作区域 -->
    <div class="operations-section">
      <div class="section-title">Variations列处理功能</div>
      
      <!-- 新增列功能 -->
      <div class="operation-group">
        <div class="operation-title">第一步：新增二十一列</div>
        <div class="columns-info">
          <p>将在表格中新增以下21列：</p>
          <div class="columns-list">
            <div v-for="(column, index) in newColumns" :key="index" class="column-item">
              {{ index + 1 }}. {{ column.name }}
            </div>
          </div>
        </div>
        
        <el-button 
          type="primary" 
          @click="addNewColumns" 
          :loading="isAddingColumns"
          :disabled="!databaseId"
          class="operation-btn"
        >
          {{ isAddingColumns ? '添加中...' : '新增二十一列' }}
        </el-button>
      </div>

      <!-- 处理Variations列内容功能 -->
      <div class="operation-group">
        <div class="operation-title">第二步：处理Variations列内容</div>
        <div class="operation-description">
          <p>将根据产品名称和Variations列内容，自动拆分并填入对应的新列中。</p>
          <p><strong>支持的产品类型：</strong>硬壳本、名字项链、狗牌、骨灰项链、十字架项链</p>
          <p><strong>关键词识别：</strong>自动识别Color/Colour、Size、Font、Material等关键词</p>
        </div>
        
        <el-button 
          type="success" 
          @click="handleProcessVariationsContent" 
          :loading="isProcessingVariations"
          :disabled="!databaseId"
          class="operation-btn"
        >
          {{ isProcessingVariations ? '处理中...' : '处理Variations列内容' }}
        </el-button>
      </div>
      
      <!-- 操作状态显示 -->
      <div v-if="operationMessage" class="message" :class="{ 'error': operationMessage.includes('失败') || operationMessage.includes('错误') }">
        {{ operationMessage }}
      </div>
    </div>

    <!-- 调试面板 -->
    <div class="debug-section">
      <div class="section-title">
        🧪 调试面板
        <el-button 
          type="text" 
          @click="showDebugPanel = !showDebugPanel"
          class="toggle-btn"
        >
          {{ showDebugPanel ? '收起' : '展开' }}
        </el-button>
      </div>
      
      <div v-if="showDebugPanel" class="debug-panel">
        <div class="debug-tabs">
          <div 
            class="debug-tab" 
            :class="{ active: debugActiveTab === 'parse' }"
            @click="debugActiveTab = 'parse'"
          >
            Variations解析调试
          </div>
          <div 
            class="debug-tab" 
            :class="{ active: debugActiveTab === 'read' }"
            @click="debugActiveTab = 'read'"
          >
            Variations读取调试
          </div>
          <div 
            class="debug-tab" 
            :class="{ active: debugActiveTab === 'readTest' }"
            @click="debugActiveTab = 'readTest'"
          >
            单元格读取测试
          </div>
        </div>
        
        <div class="debug-content">
          <!-- Variations解析调试标签页 -->
          <div v-if="debugActiveTab === 'parse'">
            <!-- 产品类型选择 -->
            <div class="debug-group">
              <label>产品类型：</label>
              <el-select v-model="debugProductType" @change="loadDebugSampleData">
                <el-option label="硬壳本" value="硬壳本" />
                <el-option label="名字项链" value="名字项链" />
                <el-option label="狗牌" value="狗牌" />
                <el-option label="骨灰项链" value="骨灰项链" />
                <el-option label="十字架项链" value="十字架项链" />
              </el-select>
            </div>
            
            <!-- Variations内容输入 -->
            <div class="debug-group">
              <label>Variations内容：</label>
              <el-input
                v-model="debugVariationsText"
                type="textarea"
                :rows="4"
                placeholder="请输入Variations列的内容..."
              />
            </div>
            
            <!-- 调试操作按钮 -->
            <div class="debug-actions">
              <el-button type="primary" @click="debugParseVariations">
                解析测试
              </el-button>
              <el-button @click="loadDebugSampleData">
                加载示例数据
              </el-button>
              <el-button @click="clearDebugLogs">
                清空日志
              </el-button>
            </div>
            
            <!-- 解析结果 -->
            <div v-if="debugResult" class="debug-result">
              <h4>解析结果：</h4>
              <pre>{{ debugResult }}</pre>
            </div>
            
            <!-- 调试日志 -->
            <div class="debug-logs">
              <h4>调试日志：</h4>
              <div class="log-container">
                <div 
                  v-for="(log, index) in debugLogs" 
                  :key="index" 
                  class="log-item"
                  :class="log.type"
                >
                  <span class="log-time">[{{ log.timestamp }}]</span>
                  <span class="log-message">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Variations读取调试标签页 -->
          <div v-if="debugActiveTab === 'read'">
            <!-- 数据表信息 -->
            <div class="debug-group">
              <label>当前数据表：</label>
              <div class="table-info">
                <p v-if="databaseId">数据库ID: {{ databaseId }}</p>
                <p v-else class="no-table">未选择数据表</p>
              </div>
            </div>
            
            <!-- 进度显示 -->
            <div v-if="readDebugTotal > 0" class="debug-group">
              <label>处理进度：</label>
              <el-progress 
                :percentage="Math.round((readDebugProgress / readDebugTotal) * 100)" 
                :format="(percentage) => `${readDebugProgress}/${readDebugTotal} (${percentage}%)`"
              />
            </div>
            
            <!-- 调试操作按钮 -->
            <div class="debug-actions">
              <el-button type="info" @click="debugGetTableInfo">
                获取表信息
              </el-button>
              <el-button @click="clearReadDebugLogs">
                清空日志
              </el-button>
            </div>
            
            <!-- 读取结果 -->
            <div v-if="readDebugResult" class="debug-result">
              <h4>读取结果：</h4>
              <pre>{{ readDebugResult }}</pre>
            </div>
            
            <!-- 读取调试日志 -->
            <div class="debug-logs">
              <h4>调试日志：</h4>
              <div class="log-container">
                <div 
                  v-for="(log, index) in readDebugLogs" 
                  :key="index" 
                  class="log-item"
                  :class="log.type"
                >
                  <span class="log-time">[{{ log.timestamp }}]</span>
                  <span class="log-message">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 单元格读取测试标签页 -->
          <div v-if="debugActiveTab === 'readTest'">
            <!-- 数据表信息 -->
            <div class="debug-group">
              <label>当前数据表：</label>
              <div class="table-info">
                <p v-if="databaseId">数据库ID: {{ databaseId }}</p>
                <p v-else class="no-table">未选择数据表</p>
              </div>
            </div>
            
            <!-- 进度显示 -->
            <div v-if="readTestDebugTotal > 0" class="debug-group">
              <label>读取进度：</label>
              <el-progress 
                :percentage="Math.round((readTestDebugProgress / readTestDebugTotal) * 100)" 
                :format="(percentage) => `${readTestDebugProgress}/${readTestDebugTotal} (${percentage}%)`"
              />
            </div>
            
            <!-- 调试操作按钮 -->
            <div class="debug-actions">
              <el-button type="primary" @click="debugReadCellContents">
                读取单元格内容
              </el-button>
              <el-button type="success" @click="debugReadTestVariations">
                Variations读取测试
              </el-button>
              <el-button @click="clearReadTestDebugLogs">
                清空日志
              </el-button>
            </div>
            
            <!-- 读取结果 -->
            <div v-if="readTestDebugResult" class="debug-result">
              <h4>读取结果：</h4>
              <pre>{{ readTestDebugResult }}</pre>
            </div>
            
            <!-- 读取数据展示 -->
            <div v-if="readTestDebugData.length > 0" class="debug-result">
              <h4>读取的Variations内容和品名：</h4>
              <div class="read-data-container">
                <div 
                  v-for="(item, index) in readTestDebugData" 
                  :key="index" 
                  class="read-data-item"
                  :class="{
                    'success': item.hasProductName && item.hasVariationsContent,
                    'warning': (item.hasProductName || item.hasVariationsContent) && !(item.hasProductName && item.hasVariationsContent),
                    'error': !item.hasProductName && !item.hasVariationsContent
                  }"
                >
                  <h5>
                    记录 {{ item.recordIndex }} (ID: {{ item.recordId }})
                    <span v-if="item.hasProductName && item.hasVariationsContent" class="status-badge success">✅ 完整</span>
                    <span v-else-if="item.hasProductName || item.hasVariationsContent" class="status-badge warning">⚠️ 部分</span>
                    <span v-else class="status-badge error">❌ 失败</span>
                  </h5>
                  <div class="data-details">
                    <p><strong>读取时间:</strong> {{ new Date(item.timestamp).toLocaleString() }}</p>
                    <p><strong>单元格数量:</strong> {{ item.cellCount }}</p>
                    
                    <!-- 显示品名 -->
                    <div class="field-section">
                      <h6>品名：</h6>
                      <div class="field-value" :class="{ 'found': item.hasProductName, 'not-found': !item.hasProductName }">
                        <span v-if="item.hasProductName" class="success-text">{{ item.productName }}</span>
                        <span v-else class="error-text">{{ item.productName }}</span>
                      </div>
                    </div>
                    
                    <!-- 显示Variations内容 -->
                    <div class="field-section">
                      <h6>Variations内容：</h6>
                      <div class="field-value" :class="{ 'found': item.hasVariationsContent, 'not-found': !item.hasVariationsContent }">
                        <span v-if="item.hasVariationsContent" class="success-text">
                          {{ item.variationsContent.length > 200 ? item.variationsContent.substring(0, 200) + '...' : item.variationsContent }}
                        </span>
                        <span v-else class="error-text">{{ item.variationsContent }}</span>
                      </div>
                    </div>
                    
                    <!-- 显示错误信息 -->
                    <div v-if="item.error" class="error-section">
                      <h6>错误信息：</h6>
                      <div class="error-text">{{ item.error }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 单元格读取测试调试日志 -->
            <div class="debug-logs">
              <h4>调试日志：</h4>
              <div class="log-container">
                <div 
                  v-for="(log, index) in readTestDebugLogs" 
                  :key="index" 
                  class="log-item"
                  :class="log.type"
                >
                  <span class="log-time">[{{ log.timestamp }}]</span>
                  <span class="log-message">{{ log.message }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .main {
    font-weight: normal;
  }

  .label {
    display: flex;
    align-items: center;
    margin-bottom: 20px;

    .text {
      width: 70px;
      margin-right: 10px;
      white-space: nowrap;
      font-size: 14px;
    }

    :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
      color: #fff;
      background-color: rgb(20, 86, 240);
      border-color: rgb(20, 86, 240);
      box-shadow: 1px 0 0 0 rgb(20, 86, 240);
    }

    :deep(.el-radio-button__inner) {
      font-weight: 300;
    }

    :deep(.el-radio-button__inner:hover) {
      color: rgb(20, 86, 240);
    }

    :deep(.el-input__inner) {
      font-weight: 300;
    }
  }

  .operations-section {
    margin: 30px 0;
    padding: 20px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    background-color: #fafafa;
  }

  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    text-align: center;
  }

  .operation-group {
    margin-bottom: 30px;
    padding: 20px;
    background-color: white;
    border-radius: 6px;
    border: 1px solid #dcdfe6;
  }

  .operation-title {
    font-size: 16px;
    font-weight: 600;
    color: #409eff;
    margin-bottom: 15px;
    padding-bottom: 8px;
    border-bottom: 2px solid #409eff;
  }

  .operation-description {
    margin-bottom: 20px;
    color: #606266;
    line-height: 1.6;
  }

  .operation-description p {
    margin: 8px 0;
  }

  .operation-description strong {
    color: #303133;
  }

  .columns-info {
    margin-bottom: 20px;
  }

  .columns-info p {
    margin: 0 0 10px 0;
    color: #606266;
    font-weight: 500;
  }

  .columns-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 8px;
    max-height: 200px;
    overflow-y: auto;
    padding: 10px;
    background-color: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #e9ecef;
  }

  .column-item {
    padding: 6px 10px;
    background-color: #e3f2fd;
    border-radius: 4px;
    font-size: 12px;
    color: #1976d2;
    border: 1px solid #bbdefb;
  }

  .operation-btn {
    width: 100%;
    height: 44px;
    font-size: 14px;
    font-weight: 500;
  }

  .message {
    margin-top: 20px;
    padding: 15px;
    border-radius: 6px;
    text-align: center;
    font-size: 14px;
    font-weight: 500;
  }

  .message:not(.error) {
    background-color: #f0f9ff;
    color: #409eff;
    border: 1px solid #b3d8ff;
  }

  .message.error {
    background-color: #fef0f0;
    color: #f56c6c;
    border: 1px solid #fbc4c4;
  }

  /* 调试面板样式 */
  .debug-section {
    margin: 30px 0;
    padding: 20px;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    background-color: #fafafa;
  }

  .toggle-btn {
    margin-left: 10px;
    font-size: 12px;
  }

  .debug-panel {
    background-color: white;
    border-radius: 6px;
    border: 1px solid #dcdfe6;
    overflow: hidden;
  }

  .debug-tabs {
    display: flex;
    background-color: #f5f7fa;
    border-bottom: 1px solid #dcdfe6;
  }

  .debug-tab {
    padding: 12px 20px;
    cursor: pointer;
    border-right: 1px solid #dcdfe6;
    font-size: 14px;
    color: #606266;
  }

  .debug-tab.active {
    background-color: white;
    color: #409eff;
    font-weight: 500;
  }

  .debug-content {
    padding: 20px;
  }

  .debug-group {
    margin-bottom: 20px;
  }

  .debug-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: #303133;
  }

  .debug-actions {
    margin: 20px 0;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .debug-result {
    margin: 20px 0;
    padding: 15px;
    background-color: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #e9ecef;
  }

  .debug-result h4 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 14px;
  }

  .debug-result pre {
    margin: 0;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: 'Courier New', monospace;
    font-size: 12px;
    color: #606266;
    background-color: white;
    padding: 10px;
    border-radius: 4px;
    border: 1px solid #dcdfe6;
    max-height: 200px;
    overflow-y: auto;
  }

  .debug-logs {
    margin-top: 20px;
  }

  .debug-logs h4 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 14px;
  }

  .log-container {
    max-height: 300px;
    overflow-y: auto;
    background-color: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #e9ecef;
    padding: 10px;
  }

  .log-item {
    padding: 4px 8px;
    margin-bottom: 4px;
    border-radius: 3px;
    font-family: 'Courier New', monospace;
    font-size: 12px;
    line-height: 1.4;
  }

  .log-item.info {
    background-color: #e3f2fd;
    color: #1976d2;
  }

  .log-item.success {
    background-color: #e8f5e8;
    color: #2e7d32;
  }

  .log-item.error {
    background-color: #ffebee;
    color: #c62828;
  }

  .read-data-container {
    margin-top: 15px;
  }

  .read-data-item {
    margin-bottom: 20px;
    padding: 15px;
    background-color: white;
    border-radius: 6px;
    border: 1px solid #e4e7ed;
  }

  .read-data-item h5 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 16px;
    font-weight: 600;
  }

  .data-details {
    font-size: 14px;
    color: #606266;
  }

  .data-details p {
    margin: 5px 0;
  }

  .cells-container {
    margin-top: 15px;
  }

  .cells-container h6 {
    margin: 0 0 10px 0;
    color: #303133;
    font-size: 14px;
    font-weight: 600;
  }

  .cell-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 10px;
  }

  .cell-item {
    padding: 10px;
    background-color: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #e9ecef;
  }

  .cell-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
  }

  .field-name {
    font-weight: 600;
    color: #303133;
    font-size: 13px;
  }

  .field-type {
    color: #909399;
    font-size: 11px;
    background-color: #f0f0f0;
    padding: 2px 6px;
    border-radius: 3px;
  }

    .cell-value {
    font-size: 12px;
    color: #606266;
    word-wrap: break-word;
    max-height: 60px;
    overflow-y: auto;
    background-color: white;
    padding: 5px;
    border-radius: 3px;
    border: 1px solid #dcdfe6;
  }

  .log-item.warning {
    background-color: #fff3e0;
    color: #ef6c00;
  }

  .log-time {
    font-weight: 500;
    margin-right: 8px;
  }

  .log-message {
    word-break: break-word;
  }

  .table-info {
    padding: 10px;
    background-color: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #e9ecef;
  }

  .read-data-container {
    max-height: 400px;
    overflow-y: auto;
  }

  .read-data-item {
    margin-bottom: 20px;
    padding: 15px;
    background-color: white;
    border-radius: 6px;
    border: 1px solid #dcdfe6;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .read-data-item h5 {
    margin: 0 0 10px 0;
    color: #409eff;
    font-size: 14px;
    font-weight: 600;
    padding-bottom: 5px;
    border-bottom: 1px solid #ebeef5;
  }

  .data-details p {
    margin: 5px 0;
    font-size: 12px;
    line-height: 1.4;
  }

  .data-details strong {
    color: #303133;
    font-weight: 600;
  }

  .status-complete {
    color: #67c23a;
    font-weight: 600;
  }

  .status-incomplete {
    color: #f56c6c;
    font-weight: 600;
  }

    .no-table {
    color: #f56c6c;
    font-style: italic;
  }

  .table-info p {
    margin: 0;
    color: #606266;
    font-family: 'Courier New', monospace;
    font-size: 12px;
  }

  .no-table {
    color: #f56c6c !important;
    font-style: italic;
  }

  /* Variations读取结果样式 */
  .read-data-item.success {
    border-left: 4px solid #67c23a;
    background-color: #f0f9ff;
  }

  .read-data-item.warning {
    border-left: 4px solid #e6a23c;
    background-color: #fdf6ec;
  }

  .read-data-item.error {
    border-left: 4px solid #f56c6c;
    background-color: #fef0f0;
  }

  .status-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    margin-left: 10px;
  }

  .status-badge.success {
    background-color: #f0f9ff;
    color: #67c23a;
    border: 1px solid #67c23a;
  }

  .status-badge.warning {
    background-color: #fdf6ec;
    color: #e6a23c;
    border: 1px solid #e6a23c;
  }

  .status-badge.error {
    background-color: #fef0f0;
    color: #f56c6c;
    border: 1px solid #f56c6c;
  }

  .field-section {
    margin: 10px 0;
  }

  .field-section h6 {
    margin: 0 0 5px 0;
    color: #303133;
    font-size: 13px;
    font-weight: 600;
  }

  .field-value {
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 1.4;
    word-wrap: break-word;
    max-height: 100px;
    overflow-y: auto;
  }

  .field-value.found {
    background-color: #f0f9ff;
    border: 1px solid #67c23a;
  }

  .field-value.not-found {
    background-color: #fef0f0;
    border: 1px solid #f56c6c;
  }

  .success-text {
    color: #67c23a;
    font-weight: 500;
  }

  .error-text {
    color: #f56c6c;
    font-style: italic;
  }

  .error-section {
    margin: 10px 0;
    padding: 8px 12px;
    background-color: #fef0f0;
    border: 1px solid #f56c6c;
    border-radius: 4px;
  }

  .error-section h6 {
    margin: 0 0 5px 0;
    color: #f56c6c;
    font-size: 13px;
    font-weight: 600;
  }
</style>

<style>
  .selectStyle {
    .el-select-dropdown__item {
      font-weight: 300 !important;
    }

    .el-select-dropdown__item.selected {
      color: rgb(20, 86, 240);
    }
  }
</style>
