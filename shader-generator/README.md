# AI Shader Generator

专业级 Shader 生成工具，支持实时预览和 Cocos Creator 导出。

## 功能特性

- ✏️ **代码编辑器** - 基于 Monaco Editor 的专业 GLSL 编辑器
- 👁️ **实时预览** - WebGL 2.0 实时渲染预览
- 📦 **预设模板** - 内置多种常用 Shader 效果模板
- 📤 **Cocos Creator 导出** - 一键导出为 Cocos Creator 2.x/3.x 格式
- 🌙 **深色模式** - 默认深色主题，保护视力
- 🇨🇳 **简体中文** - 完全中文化界面

## 技术栈

- React 18 + TypeScript
- Vite (构建工具)
- Zustand (状态管理)
- Monaco Editor (代码编辑器)
- WebGL 2.0 (渲染引擎)

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 生产构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
shader-generator/
├── src/
│   ├── components/       # React 组件
│   │   ├── ShaderEditor.tsx    # Shader 编辑器
│   │   ├── ShaderPreview.tsx   # Shader 预览
│   │   ├── PresetList.tsx      # 预设列表
│   │   ├── ExportPanel.tsx     # 导出面板
│   │   └── UniformPanel.tsx    # Uniform 管理
│   ├── store/            # 状态管理
│   │   └── appStore.ts
│   ├── hooks/            # 自定义 Hooks
│   │   └── useShaderPreview.ts
│   ├── utils/            # 工具函数
│   │   └── export.ts     # 导出逻辑
│   ├── App.tsx           # 主应用组件
│   ├── App.css           # 样式文件
│   └── main.tsx          # 入口文件
├── public/               # 静态资源
└── dist/                 # 构建输出
```

## 使用说明

### 1. 编辑 Shader

在编辑器标签页中，可以分别编辑顶点着色器 (Vertex Shader) 和片段着色器 (Fragment Shader)。

### 2. 预览效果

切换到预览标签页，实时查看 Shader 效果。支持：
- 播放/暂停动画
- 鼠标交互
- 编译错误提示

### 3. 使用预设

在预设模板标签页中，选择内置的 Shader 效果快速开始。

### 4. 导出到 Cocos Creator

在导出标签页中：
1. 选择目标引擎版本 (Cocos Creator 2.x 或 3.x)
2. 点击"预览导出结果"查看生成的代码
3. 点击"下载文件"保存 .effect 文件

## Cocos Creator 集成

### Cocos Creator 3.x

将导出的 `.effect` 文件放入项目的 `assets/effects` 目录中，然后在材质中使用。

### Cocos Creator 2.x

将导出的 `.effect` 文件放入项目的 `assets/resources` 目录中，然后在材质中使用。

## 内置 Uniforms

以下 uniforms 由系统自动提供：

- `u_time` - 运行时间 (秒)
- `u_resolution` - 画布分辨率 [width, height]
- `u_mouse` - 鼠标位置 [x, y]

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request!
