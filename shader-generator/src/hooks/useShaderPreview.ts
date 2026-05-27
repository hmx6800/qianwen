import { useEffect, useRef } from 'react';

interface UseShaderPreviewOptions {
  vertexShader: string;
  fragmentShader: string;
  time: number;
  resolution: [number, number];
  mousePosition: [number, number];
  isPlaying: boolean;
}

export function useShaderPreview(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  options: UseShaderPreviewOptions
) {
  const glRef = useRef<WebGL2RenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const animationFrameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());

  const { vertexShader, fragmentShader, time, resolution, mousePosition, isPlaying } = options;

  // 初始化 WebGL
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      console.error('WebGL 2 not supported');
      return;
    }

    glRef.current = gl;

    // 设置 canvas 尺寸
    resizeCanvas();

    return () => {
      if (programRef.current) {
        gl.deleteProgram(programRef.current);
      }
    };
  }, []);

  // 编译 shader
  useEffect(() => {
    const gl = glRef.current;
    if (!gl) return;

    // 清理之前的程序
    if (programRef.current) {
      gl.deleteProgram(programRef.current);
      programRef.current = null;
    }

    try {
      const program = createShaderProgram(gl, vertexShader, fragmentShader);
      if (program) {
        programRef.current = program;
        setupGeometry(gl);
      }
    } catch (error) {
      console.error('Shader compilation error:', error);
    }
  }, [vertexShader, fragmentShader]);

  // 渲染循环
  useEffect(() => {
    const gl = glRef.current;
    const program = programRef.current;
    if (!gl || !program) return;

    const render = () => {
      if (!isPlaying) return;

      gl.useProgram(program);

      // 更新 uniforms
      updateTimeUniform(gl, program, time);
      updateResolutionUniform(gl, program, resolution);
      updateMouseUniform(gl, program, mousePosition);

      // 绘制
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [time, resolution, mousePosition, isPlaying]);

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    const gl = glRef.current;
    if (!canvas || !gl) return;

    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
      canvas.width = displayWidth;
      canvas.height = displayHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  const getCompilationError = (): string | null => {
    const gl = glRef.current;
    if (!gl) return null;

    // 这里可以获取 shader 编译错误
    return null;
  };
}

// 创建 shader 程序
function createShaderProgram(
  gl: WebGL2RenderingContext,
  vertexShaderSource: string,
  fragmentShaderSource: string
): WebGLProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);

  if (!vertexShader || !fragmentShader) {
    return null;
  }

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

// 编译单个 shader
function compileShader(
  gl: WebGL2RenderingContext,
  type: GLenum,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    console.error('Shader compile error:', error);
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${error}`);
  }

  return shader;
}

// 设置几何体（全屏四边形）
function setupGeometry(gl: WebGL2RenderingContext): void {
  const vertices = new Float32Array([
    -1, -1,  // 左下
     1, -1,  // 右下
    -1,  1,  // 左上
     1,  1,  // 右上
  ]);

  const texCoords = new Float32Array([
    0, 1,  // 左下
    1, 1,  // 右下
    0, 0,  // 左上
    1, 0,  // 右上
  ]);

  // 创建 VAO
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  // 位置 buffer
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const positionLocation = gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, 'a_position');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  // UV buffer
  const texCoordBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);

  const texCoordLocation = gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, 'a_texCoord');
  gl.enableVertexAttribArray(texCoordLocation);
  gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 0, 0);
}

// 更新 time uniform
function updateTimeUniform(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  time: number
): void {
  const location = gl.getUniformLocation(program, 'u_time');
  if (location) {
    gl.uniform1f(location, time);
  }
}

// 更新 resolution uniform
function updateResolutionUniform(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  resolution: [number, number]
): void {
  const location = gl.getUniformLocation(program, 'u_resolution');
  if (location) {
    gl.uniform2f(location, resolution[0], resolution[1]);
  }
}

// 更新 mouse uniform
function updateMouseUniform(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  mousePosition: [number, number]
): void {
  const location = gl.getUniformLocation(program, 'u_mouse');
  if (location) {
    gl.uniform2f(location, mousePosition[0], mousePosition[1]);
  }
}
