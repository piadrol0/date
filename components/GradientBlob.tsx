"use client"

import { useEffect, useRef } from "react"

/* A soft blob that swells towards the pointer, over a wash of its own colours.
   Everything is blurry, so it is drawn at half size and 30 frames a second. */
const SCALE = 0.5
const FRAME_MS = 1000 / 30

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec3 pointer; // x, y, strength
uniform float time;

const vec3 ROSE = vec3(0.90, 0.16, 0.50);
const vec3 LILAC = vec3(0.70, 0.60, 0.99);
const vec3 PINK = vec3(1.00, 0.55, 0.74);
const vec3 PALE = vec3(0.98, 0.79, 0.88);

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  float unit = min(size.x, size.y);
  // Behind the card on wide screens, rising above it on tall ones.
  float tall = smoothstep(1.0, 1.5, size.y / size.x);
  vec2 p = (gl_FragCoord.xy - size * vec2(0.5, mix(0.53, 0.74, tall))) / unit;

  vec3 col = mix(PALE, vec3(0.98, 0.58, 0.76), smoothstep(0.9, 0.0, distance(uv, vec2(0.05, 0.1))));
  col = mix(col, vec3(0.82, 0.73, 0.98), 0.8 * smoothstep(0.8, 0.0, distance(uv, vec2(1.0, 0.25))));

  float a = atan(p.y, p.x + 0.00001);
  float r = mix(0.45, 0.42, tall);
  r += 0.014 * sin(2.0 * a + time * 0.7) + 0.011 * sin(3.0 * a - time * 0.9);
  vec2 toPointer = pointer.xy - p;
  float reach = length(pointer.xy);
  r += 0.06 * pointer.z * max(0.0, dot(normalize(p + 0.00001), normalize(pointer.xy + 0.00001))) * smoothstep(0.0, 0.5, reach);

  float d = length(p) / r;
  float sway = 0.35 * sin(time * 0.35);
  vec2 q = mat2(cos(sway), sin(sway), -sin(sway), cos(sway)) * p / r;
  float fold = 0.14 * sin(q.y * 3.0 + time * 0.5);
  vec3 body = mix(ROSE, PINK, smoothstep(-0.45, 0.5, q.x + fold));
  body = mix(body, LILAC, smoothstep(0.05, 0.95, q.y + 0.4 * fold));
  body += 0.12 * pointer.z * exp(-dot(toPointer, toPointer) * 14.0);
  col = mix(col, body, 0.85 * smoothstep(1.08, 0.80, d));

  // A little noise hides banding.
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
  gl_FragColor = vec4(col, 1.0);
}`

/** The background of every page. Without WebGL the page's own gradient shows. */
export function GradientBlob() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })
    if (!canvas || !gl) return

    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)
      if (!shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "p")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const uSize = gl.getUniformLocation(program, "size")
    const uPointer = gl.getUniformLocation(program, "pointer")
    const uTime = gl.getUniformLocation(program, "time")

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const target = { x: 0, y: 0, pull: 0 }
    const eased = { x: 0, y: 0, pull: 0 }
    let frame = 0
    let last = 0
    let time = 0

    const draw = () => {
      gl.uniform2f(uSize, canvas.width, canvas.height)
      gl.uniform3f(uPointer, eased.x, eased.y, eased.pull)
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      // The slack stops a 60 Hz screen from dropping to 20 frames.
      if (now - last < FRAME_MS - 4) return
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      time += dt
      const ease = 1 - Math.exp(-dt * 3)
      eased.x += (target.x - eased.x) * ease
      eased.y += (target.y - eased.y) * ease
      eased.pull += (target.pull - eased.pull) * ease
      draw()
    }

    const sync = () => {
      cancelAnimationFrame(frame)
      last = 0
      if (reducedMotion.matches) draw()
      else frame = requestAnimationFrame(tick)
    }

    const resizing = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE))
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw()
    })

    const onMove = (e: PointerEvent) => {
      const [w, h] = [canvas.clientWidth, canvas.clientHeight]
      const unit = Math.min(w, h)
      const tall = Math.min(1, Math.max(0, (h / w - 1) / 0.5))
      target.x = (e.clientX - w / 2) / unit
      target.y = (h - e.clientY - h * (0.53 + 0.21 * tall)) / unit
      target.pull = 1
    }
    const onLeave = () => {
      target.pull = 0
    }

    resizing.observe(canvas)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    reducedMotion.addEventListener("change", sync)
    sync()

    return () => {
      cancelAnimationFrame(frame)
      resizing.disconnect()
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      reducedMotion.removeEventListener("change", sync)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 -z-1 size-full" />
}
