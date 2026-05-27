import React from 'react';
import MonacoEditor from '@monaco-editor/react';
import { useAppStore } from '../store/appStore';

interface ShaderEditorProps {
  shaderType: 'vertex' | 'fragment';
}

export const ShaderEditor: React.FC<ShaderEditorProps> = ({ shaderType }) => {
  const { 
    vertexShader, 
    fragmentShader, 
    setVertexShader, 
    setFragmentShader,
    isDarkMode 
  } = useAppStore();

  const value = shaderType === 'vertex' ? vertexShader : fragmentShader;
  const onChange = shaderType === 'vertex' ? setVertexShader : setFragmentShader;

  return (
    <div className="shader-editor">
      <div className="editor-header">
        <span className="editor-title">
          {shaderType === 'vertex' ? '顶点着色器 (Vertex)' : '片段着色器 (Fragment)'}
        </span>
      </div>
      <div className="editor-container">
        <MonacoEditor
          height="100%"
          language="glsl"
          theme={isDarkMode ? 'vs-dark' : 'light'}
          value={value}
          onChange={(newValue) => onChange(newValue || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
            formatOnPaste: true,
            suggestOnTriggerCharacters: true,
            quickSuggestions: {
              other: true,
              comments: true,
              strings: true,
            },
          }}
        />
      </div>
    </div>
  );
};
