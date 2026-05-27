import React, { useEffect } from 'react';
import { useAppStore } from './store/appStore';
import { ShaderEditor } from './components/ShaderEditor';
import { ShaderPreview } from './components/ShaderPreview';
import { PresetList } from './components/PresetList';
import { ExportPanel } from './components/ExportPanel';
import { UniformPanel } from './components/UniformPanel';
import './App.css';

function App() {
  const { 
    isDarkMode, 
    toggleDarkMode, 
    language, 
    setLanguage,
    activeTab,
    setActiveTab,
    time,
    setTime
  } = useAppStore();

  // 时间动画循环
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      
      setTime(time + delta);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [time, setTime]);

  return (
    <div className={`app ${isDarkMode ? 'dark' : 'light'}`}>
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">🎨 AI Shader Generator</h1>
          <span className="app-subtitle">专业级 Shader 生成工具 - 支持 Cocos Creator 导出</span>
        </div>
        
        <div className="header-right">
          <button 
            className="lang-btn"
            onClick={() => setLanguage(language === 'zh-CN' ? 'en-US' : 'zh-CN')}
          >
            {language === 'zh-CN' ? '中文' : 'English'}
          </button>
          
          <button 
            className="theme-btn"
            onClick={toggleDarkMode}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="app-nav">
        <button 
          className={`nav-tab ${activeTab === 'editor' ? 'active' : ''}`}
          onClick={() => setActiveTab('editor')}
        >
          ✏️ 编辑器
        </button>
        <button 
          className={`nav-tab ${activeTab === 'preview' ? 'active' : ''}`}
          onClick={() => setActiveTab('preview')}
        >
          👁️ 预览
        </button>
        <button 
          className={`nav-tab ${activeTab === 'presets' ? 'active' : ''}`}
          onClick={() => setActiveTab('presets')}
        >
          📦 预设模板
        </button>
        <button 
          className={`nav-tab ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          📤 导出
        </button>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        {activeTab === 'editor' && (
          <div className="editor-layout">
            <div className="editor-pane">
              <ShaderEditor shaderType="vertex" />
            </div>
            <div className="editor-pane">
              <ShaderEditor shaderType="fragment" />
            </div>
            <div className="sidebar">
              <UniformPanel />
              <ExportPanel />
            </div>
          </div>
        )}

        {activeTab === 'preview' && (
          <div className="preview-layout">
            <ShaderPreview />
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="presets-layout">
            <PresetList />
          </div>
        )}

        {activeTab === 'export' && (
          <div className="export-layout">
            <ExportPanel />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <span>AI Shader Generator © 2024 | 生产级别 Shader 开发工具</span>
      </footer>
    </div>
  );
}

export default App;
