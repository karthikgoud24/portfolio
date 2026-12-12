import * as T from 'three';
import { planetFragment, surfaceVertex } from './shaders';
import type { Project } from '@/data/projects';

export function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Periodic turbulence packed into three octaves. Linear data, not colour.
export function turbulence() {
  const side = 512,
    bytes = new Uint8Array(side * side * 4),
    rand = randomStream(24);
  const grid = Float32Array.from({ length: side * side }, rand);
  function noise(x: number, y: number, n: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const a = x - i,
      b = y - j;
    const u = a * a * (3 - 2 * a),
      v = b * b * (3 - 2 * b);
    const x0 = i & (n - 1),
      x1 = (i + 1) & (n - 1),
      y0 = (j & (n - 1)) * side,
      y1 = ((j + 1) & (n - 1)) * side;
    return (
      (grid[x0 + y0] * (1 - u) + grid[x1 + y0] * u) * (1 - v) +
      (grid[x0 + y1] * (1 - u) + grid[x1 + y1] * u) * v
    );
  }
  for (let i = 0; i < side * side; i++) {
    const x = (i % side) / side,
      y = Math.floor(i / side) / side;
    const dx = noise(x * 4, y * 4, 4) * 0.13,
      dy = noise(x * 8, y * 8, 8) * 0.12;
    let sum = 0;
    for (let n = 8, a = 0.45; n <= 512; n *= 2, a *= 0.56)
      sum += noise((x + dx) * n, (y + dy) * n, n) * a;
    bytes[4 * i] = Math.min(255, sum * 255);
    bytes[4 * i + 1] = Math.min(255, sum * 134 + noise(x * 128, y * 128, 128) * 72 + rand() * 53);
    bytes[4 * i + 2] = rand() * 255;
    bytes[4 * i + 3] = 255;
  }
  const texture = new T.DataTexture(bytes, side, side);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
export function surface(terrain: T.Texture, style: Project['surface'] | 'earth', color: string) {
  return new T.ShaderMaterial({
    uniforms: {
      kind: {
        value: [
          'earth', 'metal', 'garden', 'crystal', 'network', 'lava', 'dune', 'ice', 'gas',
          'marble', 'mosaic',
        ].indexOf(style),
      },
      time: { value: 0 },
      terrain: { value: terrain },
      earth: { value: terrain },
      hasMap: { value: 0 },
      focus: { value: 0 },
      detail: { value: 1 },
      fade: { value: 1 },
      tint: { value: new T.Color(color) },
    },
    vertexShader: surfaceVertex,
    fragmentShader: planetFragment,
    transparent: true,
  });
}
export function stars() {
  const rand = randomStream(134);
  const count = 11500,
    array = new Float32Array(count * 3),
    seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    array[i * 3] = (rand() - 0.5) * 55;
    array[i * 3 + 1] = (rand() - 0.5) * 32;
    array[i * 3 + 2] = 8 - rand() * 88;
    seeds[i] = rand();
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(array, 3));
  geometry.setAttribute('seed', new T.BufferAttribute(seeds, 1));
  return geometry;
}
