import React, { useRef, useState, useCallback } from 'react';
import { useAppStore } from '../store/appStore';

export const ShaderPreview: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { 
    vertexShader, 
    fragmentShader, 
    time, 
    resolution,
    mousePosition,
    setMousePosition,
    isDarkMode 
  } = useAppStore();

  const [isPlaying, setIsPlaying] = useState(true);
  const [compileError, setCompileError] = useState<string | null>(null);

  // 处理鼠标移动
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition([x, y]);
    }
  }, [setMousePosition]);

  // WebGL 渲染逻辑
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      console.error('WebGL 2 not supported');
      return;
    }

    let program: WebGLProgram | null = null;
    let animationFrameId: number = 0;

    // 编译 shader 程序
    const compileProgram = () => {
      try {
        if (program) {
          gl.deleteProgram(program);
        }

        const vertShader = gl.createShader(gl.VERTEX_SHADER);
        if (!vertShader) return;
        gl.shaderSource(vertShader, vertexShader);
        gl.compileShader(vertShader);

        if (!gl.getShaderParameter(vertShader, gl.COMPILE_STATUS)) {
          const error = gl.getShaderInfoLog(vertShader);
          setCompileError(`Vertex Shader Error: ${error}`);
          return;
        }

        const fragShader = gl.createShader(gl.FRAGMENT_SHADER);
        if (!fragShader) return;
        gl.shaderSource(fragShader, fragmentShader);
        gl.compileShader(fragShader);

        if (!gl.getShaderParameter(fragShader, gl.COMPILE_STATUS)) {
          const error = gl.getShaderInfoLog(fragShader);
          setCompileError(`Fragment Shader Error: ${error}`);
          return;
        }

        program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vertShader);
        gl.attachShader(program, fragShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          const error = gl.getProgramInfoLog(program);
          setCompileError(`Program Link Error: ${error}`);
          return;
        }

        setCompileError(null);

        // 设置几何体
        const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
        const texCoords = new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]);

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        const positionLoc = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(positionLoc);
        gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

        const texCoordBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);
        const texCoordLoc = gl.getAttribLocation(program, 'a_texCoord');
        gl.enableVertexAttribArray(texCoordLoc);
        gl.vertexAttribPointer(texCoordLoc, 2, gl.FLOAT, false, 0, 0);

      } catch (err) {
        setCompileError(err instanceof Error ? err.message : 'Unknown error');
      }
    };

    compileProgram();

    // 渲染循环
    const render = () => {
      if (!program || !isPlaying) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      gl.useProgram(program);

      // 更新 uniforms
      const timeLoc = gl.getUniformLocation(program, 'u_time');
      if (timeLoc) gl.uniform1f(timeLoc, time);

      const resLoc = gl.getUniformLocation(program, 'u_resolution');
      if (resLoc) gl.uniform2f(resLoc, resolution[0], resolution[1]);

      const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
      if (mouseLoc) gl.uniform2f(mouseLoc, mousePosition[0], mousePosition[1]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (program) gl.deleteProgram(program);
    };
  }, [vertexShader, fragmentShader, time, resolution, mousePosition, isPlaying]);

  return (
    <div className="shader-preview" ref={containerRef}>
      <div className="preview-header">
        <span className="preview-title">预览</span>
        <div className="preview-controls">
          <button 
            className={`control-btn ${isPlaying ? 'playing' : ''}`}
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>
        </div>
      </div>
      
      <div 
        className="preview-canvas-container"
        onMouseMove={handleMouseMove}
      >
        <canvas ref={canvasRef} className="preview-canvas" />
        
        {compileError && (
          <div className="compile-error">
            <div className="error-header">❌ 编译错误</div>
            <pre className="error-message">{compileError}</pre>
          </div>
        )}
      </div>

      <div className="preview-info">
        <div className="info-item">
          <span className="info-label">分辨率:</span>
          <span className="info-value">{resolution[0]} × {resolution[1]}</span>
        </div>
        <div className="info-item">
          <span className="info-label">时间:</span>
          <span className="info-value">{time.toFixed(2)}s</span>
        </div>
        <div className="info-item">
          <span className="info-label">鼠标:</span>
          <span className="info-value">[{mousePosition[0].toFixed(0)}, {mousePosition[1].toFixed(0)}]</span>
        </div>
      </div>
    </div>
  );
};
