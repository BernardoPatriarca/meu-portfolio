import { $, root } from '../core/dom.js';
import { onFrame } from '../core/raf.js';

// A slow aurora field behind the hero, written by hand in WebGL (no library).
// main.js only loads this on fine-pointer devices, without reduced motion or
// Save-Data, after the page is idle. It renders at half resolution, pauses
// when the hero is offscreen or the tab is hidden, and the static CSS glow
// underneath stays as the fallback.

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uAurora;
uniform vec3 uViolet;
uniform float uGain;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
}

void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
    float t = uTime * 0.04;
    float n = fbm(p * 1.6 + vec2(t, -t * 0.6));

    // a curtain bent by noise: wide violet glow, thin aurora ribbon inside it
    float y = uv.y - 0.74 - (n - 0.5) * 0.45 - 0.08 * sin(p.x * 2.2 + t * 3.0);
    float glow = exp(-y * y * 30.0);
    float ribbon = exp(-pow(y + 0.04, 2.0) * 320.0) * smoothstep(0.4, 0.8, n);

    vec3 col = uViolet * glow * 0.26 + uAurora * ribbon * 0.38;
    float alpha = clamp(glow * 0.26 + ribbon * 0.38, 0.0, 1.0) * uGain;
    gl_FragColor = vec4(col * uGain, alpha);
}`;

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const AURORA = hex('#2EE6A8');
const VIOLET = hex('#7C6CFF');
const GAIN = { dark: 1, light: 0.6 };

function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
}

export function initAurora() {
    const host = $('.hero-bg');
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    let prog;
    try {
        prog = gl.createProgram();
        gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch {
        return; // keep the CSS glow
    }
    gl.useProgram(prog);

    // one triangle that covers the viewport
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = name => gl.getUniformLocation(prog, name);
    const uRes = u('uRes');
    const uTime = u('uTime');
    const uGain = u('uGain');
    gl.uniform3fv(u('uAurora'), AURORA);
    gl.uniform3fv(u('uViolet'), VIOLET);

    const setGain = () => gl.uniform1f(uGain, GAIN[root.getAttribute('data-theme')] ?? 1);
    setGain();
    root.addEventListener('themechange', setGain);

    const scale = 0.5; // half resolution: it is a blur anyway
    new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
    }).observe(host);

    host.appendChild(canvas);

    const start = performance.now();
    const draw = now => {
        gl.uniform1f(uTime, (now - start) / 1000 + 20);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let stop = null;
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !stop) stop = onFrame(draw);
        else if (!entry.isIntersecting && stop) { stop(); stop = null; }
    }).observe(host);

    requestAnimationFrame(() => canvas.classList.add('on'));
}
