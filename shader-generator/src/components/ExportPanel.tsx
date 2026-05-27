import React from 'react';
import { useAppStore } from '../store/appStore';
import { exportToCocosCreator, downloadFile } from '../utils/export';

export const ExportPanel: React.FC = () => {
  const { 
    vertexShader, 
    fragmentShader, 
    exportFormat, 
    setExportFormat,
    isDarkMode 
  } = useAppStore();

  const [exportedContent, setExportedContent] = React.useState<string>('');
  const [showPreview, setShowPreview] = React.useState(false);

  const handleExport = () => {
    const result = exportToCocosCreator(vertexShader, fragmentShader, exportFormat === 'cocos-creator' ? '3.x' : '2.x');
    
    if (result.success && result.content) {
      setExportedContent(result.content);
      setShowPreview(true);
    } else {
      alert('导出失败：' + result.error);
    }
  };

  const handleDownload = () => {
    const result = exportToCocosCreator(vertexShader, fragmentShader, exportFormat === 'cocos-creator' ? '3.x' : '2.x');
    
    if (result.success && result.fileName && result.content) {
      downloadFile(result.content, result.fileName);
    }
  };

  return (
    <div className="export-panel">
      <h3 className="export-title">导出设置</h3>
      
      <div className="export-options">
        <div className="option-group">
          <label className="option-label">目标引擎:</label>
          <select 
            value={exportFormat} 
            onChange={(e) => setExportFormat(e.target.value as 'cocos-creator' | 'native-glsl')}
            className="option-select"
          >
            <option value="cocos-creator">Cocos Creator 3.x</option>
            <option value="native-glsl">原生 GLSL</option>
          </select>
        </div>

        {exportFormat === 'cocos-creator' && (
          <div className="option-group">
            <label className="option-label">Cocos 版本:</label>
            <select className="option-select">
              <option value="3.x">Cocos Creator 3.x</option>
              <option value="2.x">Cocos Creator 2.x</option>
            </select>
          </div>
        )}
      </div>

      <div className="export-actions">
        <button className="export-btn primary" onClick={handleExport}>
          📄 预览导出结果
        </button>
        <button className="export-btn success" onClick={handleDownload}>
          💾 下载文件
        </button>
      </div>

      {showPreview && exportedContent && (
        <div className={`export-preview ${isDarkMode ? 'dark' : 'light'}`}>
          <div className="preview-header">
            <span>导出预览</span>
            <button className="close-btn" onClick={() => setShowPreview(false)}>✕</button>
          </div>
          <pre className="preview-content">{exportedContent}</pre>
        </div>
      )}
    </div>
  );
};
