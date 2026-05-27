import React from 'react';
import { useAppStore, presets } from '../store/appStore';

export const PresetList: React.FC = () => {
  const { loadPreset, isDarkMode } = useAppStore();

  return (
    <div className="preset-list">
      <h3 className="preset-title">预设模板</h3>
      <div className="preset-grid">
        {presets.map((preset) => (
          <div 
            key={preset.id} 
            className={`preset-card ${isDarkMode ? 'dark' : 'light'}`}
            onClick={() => loadPreset(preset)}
          >
            <div className="preset-name">{preset.name}</div>
            <div className="preset-description">{preset.description}</div>
            <button className="preset-use-btn">使用此预设</button>
          </div>
        ))}
      </div>
    </div>
  );
};
