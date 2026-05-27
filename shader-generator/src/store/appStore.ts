import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface ShaderUniform {
  id: string;
  name: string;
  type: 'float' | 'vec2' | 'vec3' | 'vec4' | 'color' | 'texture';
  value: number | number[] | string;
  min?: number;
  max?: number;
}

export interface ShaderPreset {
  id: string;
  name: string;
  description: string;
  vertexShader: string;
  fragmentShader: string;
  uniforms: ShaderUniform[];
}

interface AppState {
  // Shader code
  vertexShader: string;
  fragmentShader: string;
  
  // Uniforms
  uniforms: ShaderUniform[];
  
  // UI state
  isDarkMode: boolean;
  language: 'zh-CN' | 'en-US';
  activeTab: 'editor' | 'preview' | 'presets' | 'export';
  previewMode: '2d' | '3d';
  
  // Preview settings
  time: number;
  resolution: [number, number];
  mousePosition: [number, number];
  
  // Export settings
  exportFormat: 'cocos-creator' | 'native-glsl';
  
  // Actions
  setVertexShader: (code: string) => void;
  setFragmentShader: (code: string) => void;
  addUniform: (uniform: Omit<ShaderUniform, 'id'>) => void;
  updateUniform: (id: string, updates: Partial<ShaderUniform>) => void;
  removeUniform: (id: string) => void;
  toggleDarkMode: () => void;
  setLanguage: (lang: 'zh-CN' | 'en-US') => void;
  setActiveTab: (tab: 'editor' | 'preview' | 'presets' | 'export') => void;
  setPreviewMode: (mode: '2d' | '3d') => void;
  setTime: (time: number) => void;
  setResolution: (res: [number, number]) => void;
  setMousePosition: (pos: [number, number]) => void;
  setExportFormat: (format: 'cocos-creator' | 'native-glsl') => void;
  loadPreset: (preset: ShaderPreset) => void;
  resetShaders: () => void;
}

const defaultVertexShader = `#version 300 es
// 顶点着色器
layout(location = 0) in vec3 a_position;
layout(location = 1) in vec2 a_texCoord;

out vec2 v_uv;

void main() {
    v_uv = a_texCoord;
    gl_Position = vec4(a_position, 1.0);
}`;

const defaultFragmentShader = `#version 300 es
// 片段着色器
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

void main() {
    vec2 uv = v_uv;
    vec3 color = vec3(0.0);
    
    // 简单的渐变效果
    color.r = sin(uv.x * 10.0 + u_time) * 0.5 + 0.5;
    color.g = cos(uv.y * 10.0 + u_time) * 0.5 + 0.5;
    color.b = sin((uv.x + uv.y) * 5.0 + u_time) * 0.5 + 0.5;
    
    fragColor = vec4(color, 1.0);
}`;

const defaultUniforms: ShaderUniform[] = [
  { id: '1', name: 'u_time', type: 'float', value: 0 },
  { id: '2', name: 'u_resolution', type: 'vec2', value: [800, 600] },
  { id: '3', name: 'u_mouse', type: 'vec2', value: [0, 0] },
];

const presets: ShaderPreset[] = [
  {
    id: '1',
    name: '基础渐变',
    description: '简单的 RGB 渐变动画',
    vertexShader: defaultVertexShader,
    fragmentShader: defaultFragmentShader,
    uniforms: defaultUniforms,
  },
  {
    id: '2',
    name: '波纹效果',
    description: '水面波纹动画',
    vertexShader: defaultVertexShader,
    fragmentShader: `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = v_uv;
    vec2 center = uv - 0.5;
    float dist = length(center);
    float wave = sin(dist * 20.0 - u_time * 3.0) * 0.5 + 0.5;
    
    vec3 color = mix(vec3(0.1, 0.4, 0.8), vec3(0.2, 0.6, 0.9), wave);
    fragColor = vec4(color, 1.0);
}`,
    uniforms: defaultUniforms.slice(0, 2),
  },
  {
    id: '3',
    name: '霓虹网格',
    description: '赛博朋克风格网格',
    vertexShader: defaultVertexShader,
    fragmentShader: `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = v_uv;
    vec2 grid = abs(fract(uv * 20.0) - 0.5);
    float line = smoothstep(0.48, 0.5, max(grid.x, grid.y));
    
    vec3 neon = vec3(1.0, 0.2, 0.8) * sin(u_time) * 0.5 + 0.5;
    vec3 bg = vec3(0.05, 0.05, 0.1);
    
    fragColor = vec4(mix(bg, neon, line), 1.0);
}`,
    uniforms: defaultUniforms.slice(0, 2),
  },
  {
    id: '4',
    name: '火焰效果',
    description: '动态火焰模拟',
    vertexShader: defaultVertexShader,
    fragmentShader: `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;

float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
    vec2 uv = v_uv;
    vec2 p = uv * 2.0 - 1.0;
    
    float n = noise(p * 10.0 + u_time);
    float flame = pow(1.0 - uv.y, 2.0) * (0.5 + 0.5 * sin(u_time * 5.0 + p.x * 10.0));
    
    vec3 fireColor = mix(vec3(1.0, 0.3, 0.0), vec3(1.0, 0.8, 0.0), flame);
    vec3 smoke = vec3(0.2, 0.2, 0.2) * (1.0 - flame);
    
    fragColor = vec4(fireColor + smoke, 1.0);
}`,
    uniforms: defaultUniforms.slice(0, 2),
  },
];

export const useAppStore = create<AppState>((set, get) => ({
  vertexShader: defaultVertexShader,
  fragmentShader: defaultFragmentShader,
  uniforms: [...defaultUniforms],
  isDarkMode: true,
  language: 'zh-CN',
  activeTab: 'editor',
  previewMode: '2d',
  time: 0,
  resolution: [800, 600],
  mousePosition: [0, 0],
  exportFormat: 'cocos-creator',
  
  setVertexShader: (code) => set({ vertexShader: code }),
  setFragmentShader: (code) => set({ fragmentShader: code }),
  
  addUniform: (uniform) => set((state) => ({
    uniforms: [...state.uniforms, { ...uniform, id: uuidv4() }],
  })),
  
  updateUniform: (id, updates) => set((state) => ({
    uniforms: state.uniforms.map((u) => (u.id === id ? { ...u, ...updates } : u)),
  })),
  
  removeUniform: (id) => set((state) => ({
    uniforms: state.uniforms.filter((u) => u.id !== id),
  })),
  
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  setLanguage: (lang) => set({ language: lang }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setPreviewMode: (mode) => set({ previewMode: mode }),
  setTime: (time) => set({ time }),
  setResolution: (res) => set({ resolution: res }),
  setMousePosition: (pos) => set({ mousePosition: pos }),
  setExportFormat: (format) => set({ exportFormat: format }),
  
  loadPreset: (preset) => set({
    vertexShader: preset.vertexShader,
    fragmentShader: preset.fragmentShader,
    uniforms: preset.uniforms,
  }),
  
  resetShaders: () => set({
    vertexShader: defaultVertexShader,
    fragmentShader: defaultFragmentShader,
    uniforms: [...defaultUniforms],
  }),
}));

export { presets };
