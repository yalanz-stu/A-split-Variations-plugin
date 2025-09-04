/*
 * @Version    : v1.00
 * @Author     : Wang Chao
 * @Date       : 2025-02-27
 * @desc       : Variations列内容拆分工具
 */

// 产品类型映射配置
export const productTypeMapping = {
  '硬壳本': {
    keywords: {
      'Color': '硬壳本-封面颜色',
      'Cover Color': '硬壳本-封面颜色',
      'Colour': '硬壳本-封面颜色',
      'Inner Pages': '硬壳本-内页',
      'Personalization': '硬壳本-个性化'
    }
  },
  '名字项链': {
    keywords: {
      'Size': '名字项链-尺寸',
      'Size &': '名字项链-尺寸',
      'Size&amp': '名字项链-尺寸',
      'Color': '名字项链-颜色',
      'Colour': '名字项链-颜色',
      'Pendant Type': '名字项链-挂件类型',
      'Personalization': '名字项链-个性化'
    },
    specialRules: {
      'Size & Color': '名字项链-尺寸,名字项链-颜色',
      'Size&amp;Color': '名字项链-尺寸,名字项链-颜色'
    }
  },
  '狗牌': {
    keywords: {
      'Size': '狗牌-尺寸',
      'Size &': '狗牌-尺寸',
      'Size&amp': '狗牌-尺寸',
      'Font': '狗牌-字体',
      'Material': '狗牌-材料',
      'Color': '狗牌-颜色',
      'Colour': '狗牌-颜色',
      'Design': '狗牌-设计',
      'Design Number': '狗牌-设计',
      'Number of Discs': '狗牌-盘数',
      'Personalization': '狗牌-个性化'
    },
    specialRules: {
      'Size & Color': '狗牌-尺寸,狗牌-颜色',
      'Size&amp;Color': '狗牌-尺寸,狗牌-颜色',
      'Size & Material': '狗牌-尺寸,狗牌-材料',
      'Size&amp;Material': '狗牌-尺寸,狗牌-材料'
    }
  },
  '骨灰项链': {
    keywords: {
      'Engraving': '骨灰项链-雕刻面',
      'Color': '骨灰项链-颜色',
      'Colour': '骨灰项链-颜色',
      'Personalization': '骨灰项链-个性化'
    }
  },
  '十字架项链': {
    keywords: {
      'Chain Length': '十字架项链-链长',
      'Chain Length &': '十字架项链-链长',
      'Chain Length&amp': '十字架项链-链长',
      'Color': '十字架项链-颜色',
      'Colour': '十字架项链-颜色',
      'Engraving Sides': '十字架项链-雕刻面',
      'Personalization': '十字架项链-个性化'
    },
    specialRules: {
      'Chain Length & Color': '十字架项链-链长,十字架项链-颜色',
      'Chain Length&amp;Color': '十字架项链-链长,十字架项链-颜色'
    }
  }
};

// HTML实体解码函数
export function decodeHtmlEntities(text) {
  if (!text) return text;
  const entities = {
    '&#39;': "'",
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&apos;': "'"
  };
  return text.replace(/&#39;|&amp;|&lt;|&gt;|&quot;|&apos;/g, match => entities[match] || match);
}

// 预处理Variations文本，清理换行符和特殊字符
export function preprocessVariationsText(text) {
  if (!text) return text;
  
  // 解码HTML实体
  let processed = decodeHtmlEntities(text);
  
  // 清理换行符，替换为空格
  processed = processed.replace(/\n/g, ' ');
  
  // 清理多余的空格
  processed = processed.replace(/\s+/g, ' ');
  
  // 清理开头和结尾的空格
  processed = processed.trim();
  
  console.log('🔧 预处理后的Variations文本:', processed);
  return processed;
}

// 智能提取关键词后的内容
export function extractContentAfterKeyword(text, keyword) {
  try {
    console.log(`🔍 提取关键词 [${keyword}] 的内容`);
    
    // 查找关键词位置
    const keywordIndex = text.indexOf(keyword + ':');
    if (keywordIndex === -1) {
      console.log(`❌ 未找到关键词 [${keyword}:]`);
      return null;
    }
    
    // 计算内容开始位置
    const contentStartIndex = keywordIndex + keyword.length + 1;
    
    // 查找下一个关键词的开始位置
    let nextKeywordIndex = -1;
    const possibleNextKeywords = [
      'Engraving:', 'Color:', 'Colour:', 'Personalization:', 'Size:', 'Font:', 'Design:', 'Design Number:', 'Number of Discs:',
      'Pendant Type:', 'Chain Length:', 'Engraving Sides:', 'Inner Pages:', 'Cover Color:', 'Material:'
    ];
    
    for (const nextKeyword of possibleNextKeywords) {
      if (nextKeyword !== keyword + ':') {
        const index = text.indexOf(nextKeyword, contentStartIndex);
        if (index !== -1 && (nextKeywordIndex === -1 || index < nextKeywordIndex)) {
          nextKeywordIndex = index;
        }
      }
    }
    
    // 特殊处理：如果当前关键词是Font或Design Number，需要更精确的边界识别
    if (keyword === 'Font' || keyword === 'Design Number') {
      // 查找逗号作为边界
      const commaIndex = text.indexOf(',', contentStartIndex);
      if (commaIndex !== -1 && (nextKeywordIndex === -1 || commaIndex < nextKeywordIndex)) {
        nextKeywordIndex = commaIndex;
      }
    }
    
    // 提取内容
    let content;
    if (nextKeywordIndex !== -1) {
      content = text.substring(contentStartIndex, nextKeywordIndex).trim();
    } else {
      content = text.substring(contentStartIndex).trim();
    }
    
    // 特殊处理：Personalization内容保持原始格式
    if (keyword === 'Personalization') {
      console.log(`🔧 保持Personalization原始格式: [${content}]`);
      return content; // 不做任何清理，保持原始格式
    }
    
    // 其他关键词：清理内容（移除多余的换行符和空格，以及末尾的逗号）
    content = content.replace(/\s+/g, ' ').trim();
    content = content.replace(/,$/, '').trim(); // 移除末尾的逗号
    
    // 移除末尾的逗号（如果存在）
    content = content.replace(/,$/, '').trim();
    
    console.log(`✅ 提取到内容: [${content}]`);
    return content;
    
  } catch (error) {
    console.error(`❌ 提取关键词 [${keyword}] 内容时出错:`, error);
    return null;
  }
}

// 更智能的Variations解析函数
export function parseVariationsSmart(variationsText, productName) {
  if (!variationsText || !productName || !productTypeMapping[productName]) {
    console.log('❌ 基本参数验证失败:', { variationsText: !!variationsText, productName, hasMapping: !!productTypeMapping[productName] });
    return {};
  }

  const config = productTypeMapping[productName];
  const result = {};
  
  console.log('🔍 开始智能解析:', { productName, config });
  
  try {
    // 预处理文本
    const processedText = preprocessVariationsText(variationsText);
    console.log('🔧 预处理后的文本:', processedText);
    
    // 处理特殊规则
    if (config.specialRules && typeof config.specialRules === 'object') {
      console.log('🔍 处理特殊规则:', config.specialRules);
      for (const [specialKey, columns] of Object.entries(config.specialRules)) {
        try {
          // 检查是否包含特殊规则关键词（包括HTML实体编码的版本）
          const specialKeyVariations = [
            specialKey,
            specialKey.replace(/&/g, '&amp;'),
            specialKey.replace(/&amp;/g, '&')
          ];
          
          let foundSpecialKey = false;
          let actualKey = '';
          
          for (const key of specialKeyVariations) {
            if (processedText.includes(key + ':')) {
              foundSpecialKey = true;
              actualKey = key;
              break;
            }
          }
          
          if (foundSpecialKey) {
            console.log('✅ 找到特殊规则匹配:', actualKey);
            
            // 使用智能内容提取方法
            const content = extractContentAfterKeyword(processedText, actualKey);
            console.log(`📝 特殊规则内容 [${actualKey}]:`, content);
            
            if (Array.isArray(columns) && columns.length > 0 && content) {
              // 处理分号分隔的内容
              const values = content.split(';').map(v => v.trim()).filter(v => v);
              console.log(`🔍 分号分隔的值:`, values);
              
              for (let i = 0; i < Math.min(values.length, columns.length); i++) {
                const columnName = columns[i];
                const value = values[i];
                if (columnName && value) {
                  result[columnName] = value;
                  console.log(`✅ 设置 ${columnName}:`, value);
                }
              }
            } else if (typeof columns === 'string' && content) {
              // 处理逗号分隔的列名
              const columnNames = columns.split(',').map(c => c.trim());
              console.log(`🔍 逗号分隔的列名:`, columnNames);
              
              // 对于狗牌的特殊规则，尝试智能分割
              if (columnNames.length === 2 && (actualKey.includes('Size') && (actualKey.includes('Color') || actualKey.includes('Material')))) {
                console.log(`🔍 尝试智能分割 [${actualKey}]: ${content}`);
                
                // 对于Size & Color，尝试用空格分割
                if (actualKey.includes('Color')) {
                  // 查找最后一个空格的位置，用于分割尺寸和颜色
                  const lastSpaceIndex = content.lastIndexOf(' ');
                  if (lastSpaceIndex !== -1) {
                    const sizePart = content.substring(0, lastSpaceIndex).trim();
                    const colorPart = content.substring(lastSpaceIndex + 1).trim();
                    
                    result[columnNames[0]] = sizePart; // 尺寸
                    result[columnNames[1]] = colorPart; // 颜色
                    console.log(`✅ 智能分割Size & Color: ${columnNames[0]}=${sizePart}, ${columnNames[1]}=${colorPart}`);
                  } else {
                    // 如果无法分割，将整个内容分配给第一个列
                    result[columnNames[0]] = content;
                    console.log(`✅ 无法分割Size & Color，设置 ${columnNames[0]}:`, content);
                  }
                }
                // 对于Size & Material，尝试用下划线分割
                else if (actualKey.includes('Material')) {
                  const parts = content.split('_');
                  if (parts.length >= 2) {
                    const sizePart = parts[0].trim();
                    const materialPart = parts.slice(1).join('_').trim();
                    
                    result[columnNames[0]] = sizePart; // 尺寸
                    result[columnNames[1]] = materialPart; // 材料
                    console.log(`✅ 智能分割Size & Material: ${columnNames[0]}=${sizePart}, ${columnNames[1]}=${materialPart}`);
                  } else {
                    // 如果无法分割，将整个内容分配给第一个列
                    result[columnNames[0]] = content;
                    console.log(`✅ 无法分割Size & Material，设置 ${columnNames[0]}:`, content);
                  }
                } else {
                  // 对于其他情况，将内容分配给第一个列
                  result[columnNames[0]] = content;
                  console.log(`✅ 设置 ${columnNames[0]}:`, content);
                }
              } else {
                // 对于其他情况，将内容分配给第一个列
                result[columnNames[0]] = content;
                console.log(`✅ 设置 ${columnNames[0]}:`, content);
              }
            }
          }
        } catch (error) {
          console.error(`❌ 处理特殊规则 [${specialKey}] 时出错:`, error);
        }
      }
    }
    
    // 处理普通关键词
    if (config.keywords && typeof config.keywords === 'object') {
      console.log('🔍 处理普通关键词:', config.keywords);
      for (const [keyword, columnName] of Object.entries(config.keywords)) {
        try {
          // 检查是否包含关键词（包括HTML实体编码的版本）
          const keywordVariations = [
            keyword,
            keyword.replace(/&/g, '&amp;'),
            keyword.replace(/&amp;/g, '&')
          ];
          
          let foundKeyword = false;
          let actualKeyword = '';
          
          for (const key of keywordVariations) {
            if (processedText.includes(key + ':')) {
              foundKeyword = true;
              actualKeyword = key;
              break;
            }
          }
          
          if (foundKeyword) {
            console.log('✅ 找到关键词匹配:', actualKeyword);
            
            // 使用智能内容提取方法
            const content = extractContentAfterKeyword(processedText, actualKeyword);
            console.log(`📝 关键词内容 [${actualKeyword}]:`, content);
            
            if (content) {
              // 检查是否已经通过特殊规则设置了该字段
              if (!result[columnName]) {
                result[columnName] = content;
                console.log(`✅ 设置 ${columnName}:`, content);
              } else {
                console.log(`⚠️ 跳过 ${columnName}，已通过特殊规则设置:`, result[columnName]);
              }
            }
          }
        } catch (error) {
          console.error(`❌ 处理关键词 [${keyword}] 时出错:`, error);
        }
      }
    }
    
    console.log('🎯 最终解析结果:', result);
    return result;
    
  } catch (error) {
    console.error('❌ 智能解析过程中出现错误:', error);
    return {};
  }
}

  // 更智能的骨灰项链解析函数
  export function parseBoneNecklaceVariationsEnhanced(variationsText) {
    if (!variationsText) return {};
    
    console.log('🔍 开始增强解析骨灰项链Variations:', variationsText);
    
    const result = {};
    
    try {
      // 预处理文本（解码HTML实体，但保持换行符用于Personalization）
      let processedText = decodeHtmlEntities(variationsText);
      console.log('🔧 HTML实体解码后:', processedText);
      
      // 1. 提取Engraving信息（支持特殊格式）
      if (processedText.includes('Engraving:')) {
        const engravingContent = extractContentAfterKeyword(processedText, 'Engraving');
        if (engravingContent) {
          result['骨灰项链-雕刻面'] = engravingContent;
          console.log('✅ 雕刻面:', engravingContent);
        }
      }
      
      // 2. 提取Color信息（如果没有则设为空字符串）
      if (processedText.includes('Color:')) {
        const colorContent = extractContentAfterKeyword(processedText, 'Color');
        if (colorContent) {
          result['骨灰项链-颜色'] = colorContent;
          console.log('✅ 颜色:', colorContent);
        }
      } else {
        console.log('⚠️ 未找到Color信息，设置为空字符串');
        result['骨灰项链-颜色'] = '';
      }
      
      // 3. 提取Personalization信息（保持原始格式，包括换行符）
      if (processedText.includes('Personalization:')) {
        const personalizationContent = extractContentAfterKeyword(processedText, 'Personalization');
        if (personalizationContent) {
          result['骨灰项链-个性化'] = personalizationContent;
          console.log('✅ 个性化:', personalizationContent);
        }
      }
      
      // 4. 验证所有必需字段都已设置
      if (!result['骨灰项链-雕刻面']) {
        result['骨灰项链-雕刻面'] = '';
        console.log('⚠️ 雕刻面为空，设置为空字符串');
      }
      if (!result['骨灰项链-颜色']) {
        result['骨灰项链-颜色'] = '';
        console.log('⚠️ 颜色为空，设置为空字符串');
      }
      if (!result['骨灰项链-个性化']) {
        result['骨灰项链-个性化'] = '';
        console.log('⚠️ 个性化为空，设置为空字符串');
      }
      
      console.log('🎯 增强骨灰项链解析结果:', result);
      return result;
      
    } catch (error) {
      console.error('❌ 增强骨灰项链解析出错:', error);
      // 返回默认值，确保不会崩溃
      return {
        '骨灰项链-雕刻面': '',
        '骨灰项链-颜色': '',
        '骨灰项链-个性化': ''
      };
    }
  }

// 增强的名字项链解析函数
export function parseNameNecklaceVariationsEnhanced(variationsText) {
  if (!variationsText) return {};
  
  console.log('🔍 开始增强解析名字项链Variations:', variationsText);
  
  const result = {};
  
  try {
    // 预处理文本（解码HTML实体，但保持换行符用于Personalization）
    let processedText = decodeHtmlEntities(variationsText);
    console.log('🔧 HTML实体解码后:', processedText);
    
    // 1. 提取Size & Color信息（支持多种格式）
    if (processedText.includes('Size & Color:') || processedText.includes('Size&amp;Color:')) {
      const sizeColorContent = extractContentAfterKeyword(processedText, 'Size & Color');
      if (sizeColorContent) {
        // 智能分割尺寸和颜色
        const sizeColorResult = parseSizeAndColor(sizeColorContent);
        result['名字项链-尺寸'] = sizeColorResult.size;
        result['名字项链-颜色'] = sizeColorResult.color;
        console.log('✅ 尺寸:', sizeColorResult.size);
        console.log('✅ 颜色:', sizeColorResult.color);
      }
    }
    
    // 2. 提取Pendant Type信息（支持多种格式）
    if (processedText.includes('Pendant Type:') || processedText.includes('Pendant Counts:')) {
      let pendantContent = null;
      if (processedText.includes('Pendant Type:')) {
        pendantContent = extractContentAfterKeyword(processedText, 'Pendant Type');
      } else if (processedText.includes('Pendant Counts:')) {
        pendantContent = extractContentAfterKeyword(processedText, 'Pendant Counts');
      }
      
      if (pendantContent) {
        result['名字项链-挂件类型'] = pendantContent;
        console.log('✅ 挂件类型:', pendantContent);
      }
    }
    
    // 3. 提取Personalization信息（保持原始格式，包括换行符和特殊字符）
    if (processedText.includes('Personalization:')) {
      const personalizationContent = extractContentAfterKeyword(processedText, 'Personalization');
      if (personalizationContent) {
        result['名字项链-个性化'] = personalizationContent;
        console.log('✅ 个性化:', personalizationContent);
      }
    }
    
    // 4. 验证所有必需字段都已设置
    if (!result['名字项链-尺寸']) {
      result['名字项链-尺寸'] = '';
      console.log('⚠️ 尺寸为空，设置为空字符串');
    }
    if (!result['名字项链-颜色']) {
      result['名字项链-颜色'] = '';
      console.log('⚠️ 颜色为空，设置为空字符串');
    }
    if (!result['名字项链-挂件类型']) {
      result['名字项链-挂件类型'] = '';
      console.log('⚠️ 挂件类型为空，设置为空字符串');
    }
    if (!result['名字项链-个性化']) {
      result['名字项链-个性化'] = '';
      console.log('⚠️ 个性化为空，设置为空字符串');
    }
    
    console.log('🎯 增强名字项链解析结果:', result);
    return result;
    
  } catch (error) {
    console.error('❌ 增强名字项链解析出错:', error);
    // 返回默认值，确保不会崩溃
    return {
      '名字项链-尺寸': '',
      '名字项链-颜色': '',
      '名字项链-挂件类型': '',
      '名字项链-个性化': ''
    };
  }
}

// 智能解析尺寸和颜色
export function parseSizeAndColor(sizeColorText) {
  if (!sizeColorText) return { size: '', color: '' };
  
  console.log('🔍 解析尺寸和颜色:', sizeColorText);
  
  try {
    // 方法1：尝试分号分割
    if (sizeColorText.includes(';')) {
      const parts = sizeColorText.split(';').map(p => p.trim()).filter(p => p);
      if (parts.length >= 2) {
        return { size: parts[0], color: parts[1] };
      }
    }
    
    // 方法2：查找最后一个空格（通常是颜色）
    const lastSpaceIndex = sizeColorText.lastIndexOf(' ');
    if (lastSpaceIndex !== -1) {
      const size = sizeColorText.substring(0, lastSpaceIndex).trim();
      const color = sizeColorText.substring(lastSpaceIndex + 1).trim();
      
      // 验证颜色是否为常见颜色值
      const commonColors = ['GOLD', 'SILVER', 'ROSEGOLD', 'BLACK', 'WHITE', 'BRONZE', 'COPPER'];
      if (commonColors.some(c => color.toUpperCase().includes(c))) {
        return { size, color };
      }
    }
    
    // 方法3：如果都失败，返回整个文本作为尺寸
    return { size: sizeColorText, color: '' };
    
  } catch (error) {
    console.error('❌ 解析尺寸和颜色出错:', error);
    return { size: sizeColorText, color: '' };
  }
}

// 十字架项链专用解析函数
export function parseCrossNecklaceVariations(variationsText) {
  if (!variationsText) return {};
  
  console.log('🔍 开始解析十字架项链Variations:', variationsText);
  
  const result = {};
  
  try {
    // 预处理文本（解码HTML实体，但保持换行符用于Personalization）
    let processedText = decodeHtmlEntities(variationsText);
    console.log('🔧 HTML实体解码后:', processedText);
    
    // 1. 提取Chain Length & Color信息（特殊规则）
    if (processedText.includes('Chain Length & Color:') || processedText.includes('Chain Length&amp;Color:')) {
      const chainLengthColorContent = extractContentAfterKeyword(processedText, 'Chain Length & Color');
      if (chainLengthColorContent) {
        // 智能分割链长和颜色
        const chainLengthColorResult = parseChainLengthAndColor(chainLengthColorContent);
        result['十字架项链-链长'] = chainLengthColorResult.length;
        result['十字架项链-颜色'] = chainLengthColorResult.color;
        console.log('✅ 链长:', chainLengthColorResult.length);
        console.log('✅ 颜色:', chainLengthColorResult.color);
      }
    }
    
    // 2. 提取Engraving Sides信息
    if (processedText.includes('Engraving Sides:')) {
      const engravingSidesContent = extractContentAfterKeyword(processedText, 'Engraving Sides');
      if (engravingSidesContent) {
        result['十字架项链-雕刻面'] = engravingSidesContent;
        console.log('✅ 雕刻面:', engravingSidesContent);
      }
    }
    
    // 3. 提取Personalization信息（保持原始格式，包括换行符和特殊字符）
    if (processedText.includes('Personalization:')) {
      const personalizationContent = extractContentAfterKeyword(processedText, 'Personalization');
      if (personalizationContent) {
        result['十字架项链-个性化'] = personalizationContent;
        console.log('✅ 个性化:', personalizationContent);
      }
    }
    
    // 4. 验证所有必需字段都已设置
    if (!result['十字架项链-链长']) {
      result['十字架项链-链长'] = '';
      console.log('⚠️ 链长为空，设置为空字符串');
    }
    if (!result['十字架项链-颜色']) {
      result['十字架项链-颜色'] = '';
      console.log('⚠️ 颜色为空，设置为空字符串');
    }
    if (!result['十字架项链-雕刻面']) {
      result['十字架项链-雕刻面'] = '';
      console.log('⚠️ 雕刻面为空，设置为空字符串');
    }
    if (!result['十字架项链-个性化']) {
      result['十字架项链-个性化'] = '';
      console.log('⚠️ 个性化为空，设置为空字符串');
    }
    
    console.log('🎯 十字架项链解析结果:', result);
    return result;
    
  } catch (error) {
    console.error('❌ 十字架项链解析出错:', error);
    // 返回默认值，确保不会崩溃
    return {
      '十字架项链-链长': '',
      '十字架项链-颜色': '',
      '十字架项链-雕刻面': '',
      '十字架项链-个性化': ''
    };
  }
}

// 智能解析链长和颜色
export function parseChainLengthAndColor(chainLengthColorText) {
  if (!chainLengthColorText) return { length: '', color: '' };
  
  console.log('🔍 解析链长和颜色:', chainLengthColorText);
  
  try {
    // 方法1：尝试分号分割
    if (chainLengthColorText.includes(';')) {
      const parts = chainLengthColorText.split(';').map(p => p.trim()).filter(p => p);
      if (parts.length >= 2) {
        return { length: parts[0], color: parts[1] };
      }
    }
    
    // 方法2：查找最后一个空格（通常是颜色）
    const lastSpaceIndex = chainLengthColorText.lastIndexOf(' ');
    if (lastSpaceIndex !== -1) {
      const length = chainLengthColorText.substring(0, lastSpaceIndex).trim();
      const color = chainLengthColorText.substring(lastSpaceIndex + 1).trim();
      
      // 验证颜色是否为常见颜色值
      const commonColors = ['GOLD', 'SILVER', 'ROSEGOLD', 'BLACK', 'WHITE', 'BRONZE', 'COPPER'];
      if (commonColors.some(c => color.toUpperCase().includes(c))) {
        return { length, color };
      }
    }
    
    // 方法3：如果都失败，返回整个文本作为链长
    return { length: chainLengthColorText, color: '' };
    
  } catch (error) {
    console.error('❌ 解析链长和颜色出错:', error);
    return { length: chainLengthColorText, color: '' };
  }
}

// 硬壳本专用解析函数
export function parseHardcoverBookVariations(variationsText) {
  if (!variationsText) return {};
  
  console.log('🔍 开始解析硬壳本Variations:', variationsText);
  
  const result = {};
  
  try {
    // 预处理文本（解码HTML实体，但保持换行符用于Personalization）
    let processedText = decodeHtmlEntities(variationsText);
    console.log('🔧 HTML实体解码后:', processedText);
    
    // 1. 提取Color信息（支持Color和Cover Color两种格式）
    if (processedText.includes('Color:') || processedText.includes('Cover Color:')) {
      let colorContent = null;
      if (processedText.includes('Cover Color:')) {
        colorContent = extractContentAfterKeyword(processedText, 'Cover Color');
      } else if (processedText.includes('Color:')) {
        colorContent = extractContentAfterKeyword(processedText, 'Color');
      }
      
      if (colorContent) {
        // 清理颜色内容，移除末尾的逗号
        colorContent = colorContent.replace(/,$/, '').trim();
        result['硬壳本-封面颜色'] = colorContent;
        console.log('✅ 封面颜色:', colorContent);
      }
    }
    
    // 2. 提取Inner Pages信息
    if (processedText.includes('Inner Pages:')) {
      const innerPagesContent = extractContentAfterKeyword(processedText, 'Inner Pages');
      if (innerPagesContent) {
        result['硬壳本-内页'] = innerPagesContent;
        console.log('✅ 内页:', innerPagesContent);
      }
    }
    
    // 3. 提取Personalization信息（保持原始格式，包括换行符和特殊字符）
    if (processedText.includes('Personalization:')) {
      const personalizationContent = extractContentAfterKeyword(processedText, 'Personalization');
      if (personalizationContent) {
        result['硬壳本-个性化'] = personalizationContent;
        console.log('✅ 个性化:', personalizationContent);
      }
    }
    
    // 4. 验证所有必需字段都已设置
    if (!result['硬壳本-封面颜色']) {
      result['硬壳本-封面颜色'] = '';
      console.log('⚠️ 封面颜色为空，设置为空字符串');
    }
    if (!result['硬壳本-内页']) {
      result['硬壳本-内页'] = '';
      console.log('⚠️ 内页为空，设置为空字符串');
    }
    if (!result['硬壳本-个性化']) {
      result['硬壳本-个性化'] = '';
      console.log('⚠️ 个性化为空，设置为空字符串');
    }
    
    console.log('🎯 硬壳本解析结果:', result);
    return result;
    
  } catch (error) {
    console.error('❌ 硬壳本解析出错:', error);
    // 返回默认值，确保不会崩溃
    return {
      '硬壳本-封面颜色': '',
      '硬壳本-内页': '',
      '硬壳本-个性化': ''
    };
  }
}



// 主解析函数 - 根据产品类型选择对应的解析方法
export function parseVariationsByProductType(variationsText, productName) {
  console.log(`🔍 开始解析产品 [${productName}] 的Variations内容:`, variationsText);
  
  try {
    // 根据产品类型选择解析方法
    let parsedData;
    if (productName === '硬壳本') {
      console.log('🔍 使用硬壳本专用解析函数');
      parsedData = parseHardcoverBookVariations(variationsText);
    } else if (productName === '骨灰项链') {
      console.log('🔍 使用骨灰项链增强解析函数');
      parsedData = parseBoneNecklaceVariationsEnhanced(variationsText);
    } else if (productName === '名字项链') {
      console.log('🔍 使用名字项链增强解析函数');
      parsedData = parseNameNecklaceVariationsEnhanced(variationsText);
    } else if (productName === '十字架项链') {
      console.log('🔍 使用十字架项链专用解析函数');
      parsedData = parseCrossNecklaceVariations(variationsText);
    } else {
      console.log('🔍 使用通用智能解析函数');
      parsedData = parseVariationsSmart(variationsText, productName);
    }
    
    console.log(`🎯 产品 [${productName}] 解析完成:`, parsedData);
    return parsedData;
    
  } catch (error) {
    console.error(`❌ 解析产品 [${productName}] 的Variations内容时出错:`, error);
    return {};
  }
}