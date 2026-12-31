// Draws the sky, sun, moon, stars, clouds and fog on the graphics card

const DETAIL = 0.5; // the sky is soft, so it's drawn small and stretched
const EASE = 1.2; // how quickly one kind of weather turns into another

const VERTEX = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = `
  precision highp float;
  uniform vec2 size;
  uniform float time;
  uniform float drift;
  uniform vec3 top;
  uniform vec3 horizon;
  uniform vec3 cloudLit;
  uniform vec3 cloudShade;
  uniform float clouds;
  uniform float fog;
  uniform float daylight;
  uniform float golden;
  uniform vec2 sun;
  uniform vec2 flash; // where lightning struck, and how bright it is

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Layers of noise, each finer and fainter than the last
  float haze(vec2 p) {
    float total = 0.0;
    float strength = 0.5;
    for (int i = 0; i < 5; i++) {
      total += noise(p) * strength;
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
      strength *= 0.5;
    }
    return total;
  }

  // One star at a random spot in some of the squares of a grid
  float stars(vec2 p) {
    vec2 cell = floor(p);
    float pick = hash(cell + 3.7);
    vec2 spot = 0.2 + 0.6 * vec2(hash(cell + 11.1), hash(cell + 27.9));
    float d = length(fract(p) - spot);
    float twinkle = 0.7 + 0.3 * sin(time * (0.6 + pick * 1.4) + pick * 90.0);
    return step(0.62, pick) * smoothstep(0.02 + 0.04 * hash(cell + 5.3), 0.0, d) * twinkle;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    float wide = size.x / size.y;
    vec2 p = vec2(uv.x * wide, uv.y);
    float night = 1.0 - daylight;
    float open = 1.0 - smoothstep(0.5, 0.85, clouds); // thick cloud hides it all

    vec3 color = mix(horizon, top, smoothstep(0.0, 1.0, uv.y));
    color += stars(p * 17.0) * night * open * vec3(1.0, 0.97, 0.88) * smoothstep(0.0, 0.5, uv.y);

    // The sun: a wide warm halo around a small bright core
    vec2 toSun = p - vec2(sun.x * wide, sun.y);
    float s = dot(toSun, toSun);
    vec3 warm = mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.72, 0.42), golden);
    color = mix(color, warm, exp(-s * 9.0) * 0.55 * daylight * open);
    color = mix(color, vec3(1.0, 0.985, 0.92), exp(-s * 420.0) * daylight * open);

    // The moon, kept to the side so the clock stays clear of it
    vec2 toMoon = p - vec2(0.8 * wide, 0.72);
    float m = length(toMoon);
    float disc = smoothstep(0.043, 0.039, m) * (0.86 + 0.14 * noise(toMoon * 70.0 + 9.0));
    float glow = exp(-m * m * 60.0) * 0.28 + exp(-m * m * 8.0) * 0.12;
    color += vec3(0.75, 0.82, 1.0) * glow * night * open;
    color = mix(color, vec3(0.97, 0.96, 0.9), disc * night * open);

    // Clouds
    vec2 q = p * vec2(1.5, 2.6);
    q.x -= drift;
    vec2 swirl = vec2(haze(q + time * 0.012), haze(q + 4.7 - time * 0.009));
    float mist = haze(q + swirl * 1.3);
    float above = haze(q + swirl * 1.3 + vec2(-0.12, 0.2));
    float edge = mix(0.66, 0.1, clouds);
    float cloud = smoothstep(edge, edge + 0.28, mist);
    float shade = clamp((above - mist) * 2.2 + 0.3 + (0.5 - mist) * clouds * 0.9, 0.0, 1.0);
    vec3 body = mix(cloudLit, cloudShade, shade);
    body = mix(body, warm, exp(-s * 5.0) * 0.35 * daylight * (1.0 - clouds * 0.8));
    color = mix(color, body, cloud * 0.93);

    // Lightning lights the clouds from inside
    float strike = (uv.x - flash.x) * wide;
    color += vec3(0.62, 0.66, 0.9) * flash.y * (0.12 + 0.6 * exp(-strike * strike * 5.0) * mist);

    // Fog rolls along in banks, thickest near the ground
    float bank = haze(vec2(p.x * 1.1 - drift * 1.6, p.y * 3.2 + time * 0.01) + swirl * 0.6);
    float depth = mix(1.0, 0.45, uv.y);
    color = mix(color, mix(horizon, cloudLit, bank), fog * depth * smoothstep(0.15, 0.75, bank));

    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0; // hides banding
    gl_FragColor = vec4(color, 1.0);
  }
`;

const createProgram = (gl) => {
  const program = gl.createProgram();
  [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

const COLORS = ["top", "horizon", "cloudLit", "cloudShade"];
const NUMBERS = ["clouds", "fog", "daylight", "golden"];

// The parts of the sky that fade from one kind of weather to the next
const toValues = (sky) => ({
  ...Object.fromEntries(
    COLORS.map((name, i) => [name, sky.colors[i].map((c) => c / 255)])
  ),
  ...Object.fromEntries(NUMBERS.map((name) => [name, [sky[name]]])),
  sun: sky.sun,
});

export const createSky = (canvas) => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  let uniform = null; // stays empty when WebGL can't be used
  let shown = null;
  let time = Math.random() * 200; // different clouds on each visit
  let drift = time * 0.02;

  const setUp = () => {
    const program = gl && createProgram(gl);
    if (!program) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    // One triangle big enough to cover the whole screen
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const names = [...COLORS, ...NUMBERS, "size", "time", "drift", "sun", "flash"];
    uniform = Object.fromEntries(
      names.map((name) => [name, gl.getUniformLocation(program, name)])
    );
  };

  // Computers can drop the graphics context, for example after sleeping
  const handleLost = (e) => {
    e.preventDefault();
    uniform = null;
  };
  canvas.addEventListener("webglcontextlost", handleLost);
  canvas.addEventListener("webglcontextrestored", setUp);
  setUp();

  return {
    resize: () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * DETAIL));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * DETAIL));
    },

    draw: (sky, seconds, flash) => {
      if (!uniform) return;
      time += seconds;
      drift += seconds * (0.012 + sky.wind * 0.05);

      const target = toValues(sky);
      const ease = seconds ? 1 - Math.exp(-EASE * seconds) : 1;
      shown ??= target;
      for (const name in target)
        shown[name] = shown[name].map(
          (value, i) => value + (target[name][i] - value) * ease
        );

      gl.viewport(0, 0, canvas.width, canvas.height);
      COLORS.forEach((name) => gl.uniform3fv(uniform[name], shown[name]));
      NUMBERS.forEach((name) => gl.uniform1fv(uniform[name], shown[name]));
      gl.uniform2fv(uniform.sun, shown.sun);
      gl.uniform2f(uniform.flash, flash.x, flash.light);
      gl.uniform2f(uniform.size, canvas.width, canvas.height);
      gl.uniform1f(uniform.time, time);
      gl.uniform1f(uniform.drift, drift);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    destroy: () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
      canvas.removeEventListener("webglcontextrestored", setUp);
    },
  };
};
