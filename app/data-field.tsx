'use client';

import { useEffect, useRef, useState } from 'react';

const vertex = `
attribute vec3 seed;
uniform float time;
uniform vec2 pointer;
uniform vec2 fit;
uniform float pixelRatio;
varying vec3 color;
varying float intensity;

mat2 rotate(float angle) {
  return mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
}

void main() {
  float u = seed.x * 6.2831853;
  float lane = floor(seed.y * 84.0) / 83.0;
  float width = (lane - 0.5) * 2.0;
  float roll = u * 1.5 + time * 0.23;
  float radius = 0.76 + 0.11 * sin(3.0 * u + time * 0.27);
  vec3 p = vec3(
    (radius + width * 0.26 * cos(roll)) * cos(u),
    (radius + width * 0.26 * cos(roll)) * sin(u),
    width * 0.24 * sin(roll) + 0.21 * sin(2.0 * u + time * 0.30)
  );
  p.y *= 0.88;
  p.xy = rotate(0.51 + time * 0.07) * p.xy;
  p.xz = rotate(-0.28 + 0.52 * sin(time * 0.19)) * p.xz;
  p.yz = rotate(0.37 + time * 0.09) * p.yz;

  float perspective = 2.9 / (2.9 - p.z);
  vec2 surface = p.xy * perspective;
  vec2 away = surface - pointer / fit;
  float wake = exp(-dot(away, away) * 6.4);
  surface += (away * 0.36 + vec2(sin(roll), cos(roll)) * 0.07) * wake;
  gl_Position = vec4(surface * fit * 0.94, 0.0, 1.0);
  float spark = pow(seed.z, 14.0);
  gl_PointSize = pixelRatio * mix(1.05, 2.6, spark) * perspective;
  color = mix(vec3(0.21, 0.64, 0.55), vec3(0.86, 1.0, 0.41), smoothstep(-0.5, 0.7, p.y + p.z));
  intensity = (0.24 + spark * 0.69) * smoothstep(-0.75, 0.52, p.z) + 0.12 + wake * 0.30;
}
`;

const fragment = `
precision mediump float;
varying vec3 color;
varying float intensity;
void main() {
  float alpha = 1.0 - smoothstep(0.08, 0.5, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(color, alpha * intensity);
}
`;

const desktopCount = 48000;
const mobileCount = 12000;
const widthQuery = '(max-width: 760px)';

function createField(gl: WebGLRenderingContext) {
  function compile(type: number, source: string) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }

  const shaders = [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment)];
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const dispose = () => {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    shaders.forEach(shader => gl.deleteShader(shader));
  };
  if (!program || !buffer || shaders.some(shader => !shader)) {
    dispose();
    return null;
  }
  for (const shader of shaders) if (shader) gl.attachShader(program, shader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  const seeds = new Float32Array(desktopCount * 3);
  for (let i = 0; i < desktopCount; i++) {
    seeds.set([i * 0.618033989 % 1, i * 0.754877666 % 1, i * 0.569840291 % 1], i * 3);
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  const seed = gl.getAttribLocation(program, 'seed');
  gl.enableVertexAttribArray(seed);
  gl.vertexAttribPointer(seed, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    dispose,
    time: gl.getUniformLocation(program, 'time'),
    pointer: gl.getUniformLocation(program, 'pointer'),
    fit: gl.getUniformLocation(program, 'fit'),
    pixelRatio: gl.getUniformLocation(program, 'pixelRatio'),
  };
}

export default function DataField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const network = useRef<SVGSVGElement>(null);
  const paused = useRef(false);
  const [ready, setReady] = useState(false);
  const [isPaused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const restart = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia(widthQuery);
    let field = createField(gl);
    if (!field) return;

    let visible = true;
    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;
    let x = -4;
    let y = -4;
    let targetX = x;
    let targetY = y;

    function draw(now: number) {
      frame = 0;
      if (!field || !visible || document.hidden || !gl || gl.isContextLost()) return;
      const moving = !paused.current && !motion.matches;
      if (moving) {
        if (previousTime) elapsed += Math.min((now - previousTime) / 1000, 0.05);
        previousTime = now;
        x += (targetX - x) * 0.15;
        y += (targetY - y) * 0.15;
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(field.time, motion.matches ? 0 : elapsed);
      gl.uniform2f(field.pointer, motion.matches ? -4 : x, motion.matches ? -4 : y);
      gl.drawArrays(gl.POINTS, 0, compact.matches ? mobileCount : desktopCount);
      if (moving) frame = requestAnimationFrame(draw);
    }

    function update() {
      cancelAnimationFrame(frame);
      previousTime = 0;
      draw(performance.now());
    }

    function resize() {
      if (!canvas || !gl || !field) return;
      const ratio = Math.min(devicePixelRatio, compact.matches ? 1.25 : 1.6);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      const aspect = canvas.width / canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(field.fit, Math.min(1, 1 / aspect), Math.min(1, aspect));
      gl.uniform1f(field.pixelRatio, ratio);
      update();
    }

    function move(event: PointerEvent) {
      if (!canvas || event.pointerType === 'touch' || paused.current || motion.matches) return;
      const rect = canvas.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
      targetY = 1 - (event.clientY - rect.top) / rect.height * 2;
      const overlay = network.current;
      if (!overlay) return;
      const bounds = overlay.getBoundingClientRect();
      const px = event.clientX - bounds.left;
      const py = event.clientY - bounds.top;
      for (const line of overlay.querySelectorAll('line')) {
        const nx = line.x1.baseVal.value;
        const ny = line.y1.baseVal.value;
        const strength = Math.max(0, 1 - Math.hypot(px - nx, py - ny) / 155);
        line.setAttribute('x2', String(px));
        line.setAttribute('y2', String(py));
        line.style.opacity = String(strength);
      }
    }

    function leave() {
      targetX = targetY = -4;
      network.current?.querySelectorAll('line').forEach(line => { line.style.opacity = '0'; });
    }

    function onMotionChange() {
      setReducedMotion(motion.matches);
      update();
    }

    function onLoss(event: Event) {
      event.preventDefault();
      cancelAnimationFrame(frame);
      field = null;
      setReady(false);
    }

    function onRestore() {
      if (!gl) return;
      field = createField(gl);
      setReady(Boolean(field));
      resize();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { rootMargin: '-58px 0px 0px 0px' });
    intersectionObserver.observe(canvas);

    const hero = canvas.closest<HTMLElement>('section') ?? canvas;
    restart.current = update;
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    canvas.addEventListener('webglcontextlost', onLoss);
    canvas.addEventListener('webglcontextrestored', onRestore);
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', onMotionChange);
    setReducedMotion(motion.matches);
    setReady(true);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      restart.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', onLoss);
      canvas.removeEventListener('webglcontextrestored', onRestore);
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', onMotionChange);
      field?.dispose();
    };
  }, []);

  function toggleMotion() {
    paused.current = !paused.current;
    setPaused(paused.current);
    restart.current?.();
  }

  return (
    <><div className="hero-scene">
      <div className="scene-grid" aria-hidden="true"><i /><i /><i /><i /></div>
      <canvas ref={ref} aria-hidden="true" data-ready={ready} />

      {ready && !reducedMotion && (
        <button type="button" className="motion-toggle" onClick={toggleMotion}>
          <span aria-hidden="true">{isPaused ? '▷' : 'Ⅱ'}</span> {isPaused ? 'Retomar animação' : 'Pausar animação'}
        </button>
      )}
    </div>
      <svg ref={network} className="hero-network" aria-hidden="true" style={{ display: ready && !isPaused && !reducedMotion ? 'block' : 'none' }}>
        {Array.from({ length: 64 }, (_, i) => {
          const cx = ((i * 0.618034 % 1) * 96 + 2) + '%';
          const cy = ((i * 0.754878 % 1) * 94 + 3) + '%';
          return <g key={i}><circle cx={cx} cy={cy} r="1.4" /><line x1={cx} y1={cy} style={{ opacity: 0 }} /></g>;
        })}
      </svg>
    </>
  );
}
