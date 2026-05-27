/**
 * Shader 导出工具
 * 将原生 GLSL ES 3.0 shader 转换为 Cocos Creator 格式
 */

export interface ExportResult {
  success: boolean;
  content?: string;
  fileName?: string;
  error?: string;
}

/**
 * 将 GLSL ES 3.0 shader 转换为 Cocos Creator 2.x/3.x 格式
 */
export function exportToCocosCreator(
  vertexShader: string,
  fragmentShader: string,
  version: '2.x' | '3.x' = '3.x'
): ExportResult {
  try {
    if (version === '3.x') {
      return exportToCocosCreator3x(vertexShader, fragmentShader);
    } else {
      return exportToCocosCreator2x(vertexShader, fragmentShader);
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '导出失败',
    };
  }
}

/**
 * 导出为 Cocos Creator 3.x 格式 (.effect)
 */
function exportToCocosCreator3x(
  vertexShader: string,
  fragmentShader: string
): ExportResult {
  // 解析 uniforms
  const uniforms = parseUniforms(fragmentShader);
  
  // 转换顶点着色器
  const convertedVert = convertVertexShaderForCocos(vertexShader);
  
  // 转换片段着色器
  const convertedFrag = convertFragmentShaderForCocos(fragmentShader);
  
  // 生成 Cocos Creator 3.x effect 文件
  const effectContent = generateCocos3xEffect(convertedVert, convertedFrag, uniforms);
  
  return {
    success: true,
    content: effectContent,
    fileName: 'custom-shader.effect',
  };
}

/**
 * 导出为 Cocos Creator 2.x 格式 (.effect)
 */
function exportToCocosCreator2x(
  vertexShader: string,
  fragmentShader: string
): ExportResult {
  // 解析 uniforms
  const uniforms = parseUniforms(fragmentShader);
  
  // 转换顶点着色器
  const convertedVert = convertVertexShaderForCocos(vertexShader);
  
  // 转换片段着色器
  const convertedFrag = convertFragmentShaderForCocos(fragmentShader);
  
  // 生成 Cocos Creator 2.x effect 文件
  const effectContent = generateCocos2xEffect(convertedVert, convertedFrag, uniforms);
  
  return {
    success: true,
    content: effectContent,
    fileName: 'custom-shader.effect',
  };
}

/**
 * 从 shader 代码中解析 uniforms
 */
function parseUniforms(shaderCode: string): Array<{ name: string; type: string }> {
  const uniformRegex = /uniform\s+(highp|mediump|lowp)?\s*(float|int|vec2|vec3|vec4|mat2|mat3|mat4|sampler2D|samplerCube)\s+(\w+)\s*;/g;
  const uniforms: Array<{ name: string; type: string }> = [];
  
  let match;
  while ((match = uniformRegex.exec(shaderCode)) !== null) {
    uniforms.push({
      name: match[3],
      type: match[2],
    });
  }
  
  return uniforms;
}

/**
 * 转换顶点着色器以适配 Cocos Creator
 */
function convertVertexShaderForCocos(shaderCode: string): string {
  let code = shaderCode;
  
  // Cocos Creator 3.x 使用特定的 attribute 名称
  code = code.replace(/in\s+vec3\s+a_position/g, 'in vec3 a_position');
  code = code.replace(/in\s+vec2\s+a_texCoord/g, 'in vec2 a_texCoord');
  code = code.replace(/in\s+vec2\s+a_normal/g, 'in vec2 a_normal');
  code = code.replace(/in\s+vec4\s+a_color/g, 'in vec4 a_color');
  
  // 确保包含必要的 varyings
  if (!code.includes('v_uv') && code.includes('a_texCoord')) {
    code = code.replace(/out\s+vec2\s+v_uv;/, '')
               .replace('void main()', 'out vec2 v_uv;\n\nvoid main()');
  }
  
  return code;
}

/**
 * 转换片段着色器以适配 Cocos Creator
 */
function convertFragmentShaderForCocos(shaderCode: string): string {
  let code = shaderCode;
  
  // 替换输出变量名
  code = code.replace(/out\s+vec4\s+fragColor/g, 'out vec4 cc_FragColor');
  code = code.replace(/fragColor/g, 'cc_FragColor');
  
  // 添加 Cocos Creator 内置 uniforms 的兼容性
  if (!code.includes('cc_time')) {
    // 保留 u_time，但添加注释说明可以使用 cc_time
    code = code.replace(
      /(uniform\s+float\s+u_time;)/,
      '// 可以使用 cc_time.x 替代 u_time\n$1'
    );
  }
  
  return code;
}

/**
 * 生成 Cocos Creator 3.x effect 文件内容
 */
function generateCocos3xEffect(
  vertShader: string,
  fragShader: string,
  uniforms: Array<{ name: string; type: string }>
): string {
  // 生成 properties 部分
  const properties = generatePropertiesSection(uniforms);
  
  // 生成 techniques 部分
  const techniques = `
technique Technique {
    pass Pass {
        rasterizerState {
            cullMode = NONE;
        }
        
        blendState {
            targets [{
                blendSrc = SRC_ALPHA;
                blendDst = ONE_MINUS_SRC_ALPHA;
            }];
        }
        
        depthStencilState {
            depthTest = FALSE;
            depthWrite = FALSE;
        }
        
        program {
            vert = VS;
            frag = FS;
        }
    }
}`;

  // 生成完整的 effect 文件
  return `/*
 * @Author: AI Shader Generator
 * @Date: ${new Date().toISOString()}
 * @Description: Custom shader exported from AI Shader Generator
 */

${properties}

CCProgram VS {
    hash = 0x${Math.random().toString(16).slice(2, 10)};
    
    glsl-version = 300 es;
    
    ${extractGLSLCode(vertShader)}
}

CCProgram FS {
    hash = 0x${Math.random().toString(16).slice(2, 10)};
    
    glsl-version = 300 es;
    
    ${extractGLSLCode(fragShader)}
}

${techniques}
`;
}

/**
 * 生成 Cocos Creator 2.x effect 文件内容
 */
function generateCocos2xEffect(
  vertShader: string,
  fragShader: string,
  uniforms: Array<{ name: string; type: string }>
): string {
  // 生成 properties 部分
  const properties = generatePropertiesSection(uniforms, true);
  
  // 生成完整的 effect 文件 (Cocos Creator 2.x YAML 格式)
  return `# Effect for Cocos Creator 2.x
# Generated by AI Shader Generator

${properties}

shaders:
  - name: custom-shader
    sources:
      - |
${indentCode(vertShader, 8)}
      - |
${indentCode(fragShader, 8)}
`;
}

/**
 * 生成 properties 部分
 */
function generatePropertiesSection(
  uniforms: Array<{ name: string; type: string }>,
  is2x: boolean = false
): string {
  const properties: string[] = [];
  
  for (const uniform of uniforms) {
    // 跳过内置 uniforms
    if (['u_time', 'u_resolution', 'u_mouse'].includes(uniform.name)) {
      continue;
    }
    
    let defaultValue = '';
    let propType = '';
    
    switch (uniform.type) {
      case 'float':
        propType = is2x ? 'float' : 'FLOAT';
        defaultValue = '1.0';
        break;
      case 'vec2':
        propType = is2x ? 'vector2' : 'VECTOR2';
        defaultValue = '[0.0, 0.0]';
        break;
      case 'vec3':
        propType = is2x ? 'color' : 'COLOR';
        defaultValue = '[1.0, 1.0, 1.0, 1.0]';
        break;
      case 'vec4':
        propType = is2x ? 'color' : 'COLOR';
        defaultValue = '[1.0, 1.0, 1.0, 1.0]';
        break;
      case 'sampler2D':
        propType = is2x ? 'texture' : 'TEXTURE2D';
        defaultValue = 'white';
        break;
      default:
        continue;
    }
    
    if (is2x) {
      properties.push(`  ${uniform.name}: { value: ${defaultValue}, type: ${propType} }`);
    } else {
      properties.push(`${uniform.name}: { value: ${defaultValue}, type: ${propType} }`);
    }
  }
  
  if (properties.length === 0) {
    return is2x ? 'properties: {}' : 'properties: {}';
  }
  
  return is2x 
    ? `properties:\n${properties.join('\n')}`
    : `properties:\n${properties.map(p => '  ' + p).join('\n')}`;
}

/**
 * 提取 GLSL 代码部分
 */
function extractGLSLCode(code: string): string {
  // 移除版本号声明（在 effect 文件中不需要）
  return code.replace(/^#version.*$/m, '').trim();
}

/**
 * 缩进代码
 */
function indentCode(code: string, spaces: number): string {
  const indent = ' '.repeat(spaces);
  return code
    .split('\n')
    .map(line => indent + line)
    .join('\n');
}

/**
 * 导出为原生 GLSL 文件
 */
export function exportToNativeGLSL(
  vertexShader: string,
  fragmentShader: string
): ExportResult {
  return {
    success: true,
    content: `// Vertex Shader\n${vertexShader}\n\n// Fragment Shader\n${fragmentShader}`,
    fileName: 'shader.glsl',
  };
}

/**
 * 下载文件
 */
export function downloadFile(content: string, fileName: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
