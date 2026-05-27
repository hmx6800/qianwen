import React from 'react';
import { useAppStore } from '../store/appStore';

export const UniformPanel: React.FC = () => {
  const { uniforms, addUniform, updateUniform, removeUniform, isDarkMode } = useAppStore();
  
  const [newUniformName, setNewUniformName] = React.useState('u_custom');
  const [newUniformType, setNewUniformType] = React.useState<'float' | 'vec2' | 'vec3' | 'vec4'>('float');

  const handleAddUniform = () => {
    if (newUniformName.trim()) {
      let defaultValue: number | number[] = 0;
      switch (newUniformType) {
        case 'vec2':
          defaultValue = [0, 0];
          break;
        case 'vec3':
          defaultValue = [0, 0, 0];
          break;
        case 'vec4':
          defaultValue = [0, 0, 0, 0];
          break;
      }
      
      addUniform({
        name: newUniformName.trim(),
        type: newUniformType,
        value: defaultValue,
      });
      setNewUniformName('u_custom');
    }
  };

  return (
    <div className={`uniform-panel ${isDarkMode ? 'dark' : 'light'}`}>
      <h3 className="panel-title">Uniforms 管理</h3>
      
      <div className="uniform-list">
        {uniforms.map((uniform) => (
          <div key={uniform.id} className="uniform-item">
            <div className="uniform-info">
              <span className="uniform-name">{uniform.name}</span>
              <span className="uniform-type">{uniform.type}</span>
            </div>
            <button 
              className="remove-btn"
              onClick={() => removeUniform(uniform.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="add-uniform-form">
        <input
          type="text"
          value={newUniformName}
          onChange={(e) => setNewUniformName(e.target.value)}
          placeholder="Uniform 名称"
          className="uniform-input"
        />
        <select
          value={newUniformType}
          onChange={(e) => setNewUniformType(e.target.value as any)}
          className="uniform-select"
        >
          <option value="float">float</option>
          <option value="vec2">vec2</option>
          <option value="vec3">vec3</option>
          <option value="vec4">vec4</option>
        </select>
        <button className="add-btn" onClick={handleAddUniform}>
          + 添加
        </button>
      </div>
    </div>
  );
};
