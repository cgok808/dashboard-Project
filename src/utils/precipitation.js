// Draws rain, snow and lightning bolts, sharp and in front of the clouds

const MAX_RAIN = 620; // on a 1080p screen in the heaviest rain
const MAX_SNOW = 560;
const FULL_SCREEN = 1920 * 1080;
const STRIKE_GAP = [5, 14]; // seconds between lightning strikes
const STRIKE_LENGTH = 0.7;

const between = (min, max) => min + Math.random() * (max - min);

// Positions are fractions of the screen; depth runs from 0 (far) to 1 (near)
const createPiece = () => ({
  x: Math.random(),
  y: Math.random(),
  depth: Math.random() ** 1.6,
  phase: Math.random() * Math.PI * 2,
});

// A soft round flake, painted once and then stamped
const createFlake = () => {
  const flake = document.createElement("canvas");
  flake.width = flake.height = 32;
  const context = flake.getContext("2d");
  const fade = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, "rgb(255 255 255)");
  fade.addColorStop(0.35, "rgb(255 255 255 / 0.9)");
  fade.addColorStop(1, "rgb(255 255 255 / 0)");
  context.fillStyle = fade;
  context.fillRect(0, 0, 32, 32);
  return flake;
};

// A jagged path from the top of the screen, with a few short branches
const createBolt = (x) => {
  const paths = [];
  const grow = (px, py, end, lean) => {
    const path = [[px, py]];
    while (py < end) {
      px += between(-0.018, 0.018) + lean;
      py += between(0.02, 0.05);
      path.push([px, py]);
      if (!lean && Math.random() < 0.25)
        grow(px, py, py + between(0.06, 0.16), between(-0.012, 0.012) || 0.01);
    }
    paths.push({ path, width: lean ? 1 : 2.2 });
  };
  grow(x, 0, between(0.45, 0.7), 0);
  return paths;
};

export const createPrecipitation = (canvas) => {
  const context = canvas.getContext("2d");
  const flake = createFlake();
  const drops = Array.from({ length: MAX_RAIN * 2 }, createPiece);
  const flakes = Array.from({ length: MAX_SNOW * 2 }, createPiece);
  let width = 1;
  let height = 1;
  let time = 0;
  let untilStrike = between(1.5, 4);
  let strike = null;

  const count = (max, amount) =>
    Math.round(max * amount * Math.min(2, (width * height) / FULL_SCREEN));

  // Moves a piece, and brings it back at the top or side once it has left
  const move = (piece, dx, dy) => {
    piece.x = (((piece.x + dx / width) % 1) + 1) % 1;
    piece.y += dy / height;
    if (piece.y > 1.1) {
      piece.y = -0.1;
      piece.x = Math.random();
    }
  };

  const drawRain = (amount, wind, seconds) => {
    const slant = 0.06 + wind * 0.45;
    context.lineCap = "round";
    context.strokeStyle = "rgb(214 228 244)";
    for (const drop of drops.slice(0, count(MAX_RAIN, amount))) {
      const speed = 650 + drop.depth * 850;
      move(drop, speed * slant * seconds, speed * seconds);
      const length = (12 + drop.depth * 26) * (0.6 + amount * 0.4);
      const x = drop.x * width;
      const y = drop.y * height;
      context.globalAlpha = 0.14 + drop.depth * 0.34;
      context.lineWidth = 0.7 + drop.depth * 0.9;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - length * slant, y - length);
      context.stroke();
    }
  };

  const drawSnow = (amount, wind, seconds) => {
    for (const piece of flakes.slice(0, count(MAX_SNOW, amount))) {
      const speed = 28 + piece.depth * 62;
      const sway = Math.sin(time * 0.8 + piece.phase) * 16;
      move(piece, (sway + wind * 170 * (0.4 + piece.depth)) * seconds, speed * seconds);
      const size = 4 + piece.depth * 11;
      context.globalAlpha = 0.45 + piece.depth * 0.5;
      context.drawImage(flake, piece.x * width, piece.y * height, size, size);
    }
  };

  // A soft double flicker that fades away. Kept gentle and far apart, because
  // fast, hard flashing can be harmful to people with photosensitive epilepsy.
  const drawLightning = (seconds) => {
    untilStrike -= seconds;
    if (untilStrike <= 0) {
      const x = between(0.08, 0.92);
      strike = { x, age: 0, bolt: Math.random() < 0.7 ? createBolt(x) : [] };
      untilStrike = between(...STRIKE_GAP);
    }
    if (!strike) return { x: 0, light: 0 };

    strike.age += seconds;
    const { x, age, bolt } = strike;
    if (age > STRIKE_LENGTH) {
      strike = null;
      return { x: 0, light: 0 };
    }
    const fade = 1 - age / STRIKE_LENGTH;
    const light =
      Math.min(1, age / 0.05) * fade ** 2 * (0.8 + 0.2 * Math.cos(age * 18));

    context.globalAlpha = light;
    context.lineJoin = "round";
    context.strokeStyle = "rgb(240 240 255)";
    context.shadowColor = "rgb(170 180 255)";
    context.shadowBlur = 18;
    for (const { path, width: thickness } of bolt) {
      context.lineWidth = thickness;
      context.beginPath();
      path.forEach(([px, py]) => context.lineTo(px * width, py * height));
      context.stroke();
    }
    context.shadowBlur = 0;
    return { x, light: light * 0.6 };
  };

  return {
    resize: () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
    },

    // Returns the lightning, so the clouds can light up with it
    draw: ({ rain, snow, wind, lightning }, seconds) => {
      time += seconds;
      context.globalAlpha = 1;
      context.clearRect(0, 0, width, height);
      const flash = lightning ? drawLightning(seconds) : { x: 0, light: 0 };
      if (rain) drawRain(rain, wind, seconds);
      if (snow) drawSnow(snow, wind, seconds);
      return flash;
    },
  };
};
