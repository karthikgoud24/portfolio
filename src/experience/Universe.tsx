'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as T from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { flight, update, useExperience, zoomWorld } from '@/lib/experience';
import { projects } from '@/data/projects';
import { Atmosphere, OuterOrbit } from './Atmosphere';
import { cameraPath } from './camera';
import { stars, turbulence, surface, randomStream } from './materials';
import { dustFragment, dustVertex, lensFragment, planeVertex } from './shaders';

const { smoothstep, clamp, damp } = T.MathUtils;
const density = [1800, 4300, 7800, 11500];
const resolutions = [1024, 2048, 2048, 4096];
const depth = 12;

function createResources() {
  const terrain = turbulence(),
    cloud = stars(),
    move = cameraPath();
  const globes = [
    surface(terrain, 'earth', '#3899ff'),
    ...projects.map((p) => surface(terrain, p.surface, p.color)),
  ];
  const warp = new T.BufferGeometry(),
    rand = randomStream(621),
    xyz = [];
  for (let i = 0; i < 350; i++) {
    const angle = rand() * Math.PI * 2,
      r = 0.5 + rand() * 17,
      x = r * Math.cos(angle),
      y = r * Math.sin(angle),
      z = -6 - rand() * 21;
    xyz.push(x, y, z, x * 1.002, y * 1.002, z + rand() * 2.6);
  }
  warp.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  const dust = new T.ShaderMaterial({
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    uniforms: { time: { value: 0 }, boost: { value: 0 }, pull: { value: 0 } },
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const lens = new T.ShaderMaterial({
    vertexShader: planeVertex,
    fragmentShader: lensFragment,
    uniforms: {
      terrain: { value: terrain },
      sky: { value: terrain },
      time: { value: 0 },
      aspect: { value: 1 },
      approach: { value: 1 },
      opacity: { value: 0 },
      rich: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  return { terrain, cloud, move, globes, dust, lens, warp };
}

type Resources = ReturnType<typeof createResources>;
function useMaps(resources: Resources, level: number) {
  const resolution = resolutions[level];
  useEffect(() => {
    let alive = true;
    const { globes, lens, terrain } = resources;
    const loader = new T.TextureLoader();
    const map = loader.load(
      '/space/earth-' + resolution + '.webp',
      (texture) => {
        if (alive)
          for (const globe of globes.slice(0, 3)) {
            globe.uniforms.earth.value = texture;
            globe.uniforms.hasMap.value = 1;
          }
      },
      undefined,
      () => {},
    );
    map.colorSpace = T.SRGBColorSpace;
    const background = loader.load(
      resolution === 1024 ? '/space/sky-sm.webp' : '/space/sky.webp',
      (texture) => {
        if (alive) lens.uniforms.sky.value = texture;
      },
      undefined,
      () => {},
    );
    background.colorSpace = T.SRGBColorSpace;
    return () => {
      alive = false;
      map.dispose();
      background.dispose();
      for (const globe of globes) {
        globe.uniforms.earth.value = terrain;
        globe.uniforms.hasMap.value = 0;
      }
      lens.uniforms.sky.value = terrain;
    };
  }, [resources, resolution]);
}

function Station() {
  const ring = useRef<T.Group>(null);
  const path = useMemo(
    () =>
      Array.from(
        { length: 129 },
        (_, i) =>
          [Math.sin((i * Math.PI) / 64) * 1.12, Math.cos((i * Math.PI) / 64) * 1.12, 0] as [
            number,
            number,
            number,
          ],
      ),
    [],
  );
  useFrame(() => {
    if (ring.current) ring.current.rotation.z = flight.time * 0.058;
  });
  return (
    <group ref={ring} rotation={[0.93, 0.38, 0]}>
      <Line points={path} lineWidth={1} color="#8cc4d2" transparent opacity={0.5} />
      {[0.7, 0.8, 1].map((r) => (
        <mesh key={r}>
          <torusGeometry args={[r, 0.032, 8, 104]} />
          <meshStandardMaterial color="#97b4cf" metalness={0.52} roughness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <group key={i} rotation-z={(i * Math.PI) / 9}>
          <mesh position={[0.86, 0, 0]}>
            <boxGeometry args={[0.26, 0.22, 0.08]} />
            <meshStandardMaterial color={i % 3 ? '#264774' : '#adc4db'} metalness={0.3} />
          </mesh>
          <mesh position={[0.98, 0, 0.055]}>
            <boxGeometry args={[0.016, 0.12, 0.012]} />
            <meshBasicMaterial color="#94e9ff" />
          </mesh>
          {i % 3 === 0 && (
            <mesh position={[0.39, 0, 0]}>
              <boxGeometry args={[0.8, 0.033, 0.039]} />
              <meshStandardMaterial color="#87b3c6" />
            </mesh>
          )}
        </group>
      ))}
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.11, 0.15, 1.42, 18]} />
        <meshStandardMaterial color="#adbfd9" />
      </mesh>
      {[-0.56, -0.25, 0.25, 0.56].map((z) => (
        <mesh key={z} position-z={z}>
          <torusGeometry args={[0.16, 0.035, 8, 32]} />
          <meshStandardMaterial color="#fff" />
        </mesh>
      ))}
    </group>
  );
}

function Content() {
  const { gl, advance } = useThree();
  const level = useExperience((s) => s.level);
  const r = useMemo(() => createResources(), []);
  const activeResources = useRef(r);
  const layer = useRef<T.Group>(null),
    station = useRef<T.Group>(null),
    moon = useRef<T.Mesh>(null);
  const worlds = useRef<(T.Group | null)[]>([]),
    anchors = useRef<HTMLElement[]>([]);
  const rockets = useRef<T.LineSegments<T.BufferGeometry, T.LineBasicMaterial>>(null);
  const rocks = useRef<T.InstancedMesh>(null),
    lens = useRef<T.Mesh>(null);
  const stationAnchor = useRef<HTMLElement | null>(null);
  const geometry = useMemo(
    () => new T.SphereGeometry(1, [48, 64, 96, 128][level], [32, 48, 64, 96][level]),
    [level],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useMaps(r, level);
  useEffect(() => {
    const mesh = rocks.current!;
    const random = randomStream(77),
      dummy = new T.Object3D();
    for (let i = 0; i < mesh.count; i++) {
      const a = random() * Math.PI * 2,
        rad = 4 + random() * 5;
      dummy.position.set(Math.cos(a) * rad, Math.sin(a) * rad * 0.4, -10 + random() * 3);
      dummy.rotation.set(a, random() * 5, random() * 6);
      const size = 0.012 + random() ** 3 * 0.065;
      dummy.scale.set(size, size * 0.6, size * 1.15);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    anchors.current = Array.from(document.querySelectorAll('[data-anchor="earth"],[data-body]'));
    stationAnchor.current = document.querySelector('[data-anchor="station"]');
    const lost = (e: Event) => {
      e.preventDefault();
      update({ mode: 'unavailable' });
    };
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', lost);
    let last = performance.now(),
      warmup = 28,
      samples = 0,
      total = 0,
      fast = 0;
    flight.render = (time) => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      try {
        advance(time, true);
      } catch {
        update({ mode: 'unavailable' });
        return;
      }
      if (warmup > 0) {
        warmup--;
        return;
      }
      if (delta > 350 || delta <= 0) return;
      const state = useExperience.getState();
      total += delta;
      samples++;
      if (samples < 60) return;
      const average = total / samples;
      canvas.dataset.stats = JSON.stringify({
        ms: +average.toFixed(1),
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        points: gl.info.render.points,
        textures: gl.info.memory.textures,
        programs: gl.info.programs?.length,
      });
      total = 0;
      samples = 0;
      if (state.quality !== 'Auto') return;
      fast = average < 17.6 ? fast + 1 : 0;
      if (average > 24 && state.level > 0) {
        update({ level: state.level - 1 });
        warmup = 30;
      } else if (fast >= 16 && state.level < 2 && !matchMedia('(pointer:coarse)').matches) {
        update({ level: state.level + 1 });
        fast = 0;
        warmup = 45;
      }
    };
    return () => {
      flight.render = null;
      document.documentElement.removeAttribute('data-rendered');
      canvas.removeEventListener('webglcontextlost', lost);
      for (const obj of [r.cloud, r.warp, r.terrain, r.lens, r.dust, ...r.globes]) obj.dispose();
    };
  }, [advance, gl, r]);
  useFrame(({ camera, size }, delta) => {
    const r = activeResources.current;
    const p = flight.progress,
      dt = clamp(delta, 0, 0.05),
      time = flight.time;
    const cam = camera as T.PerspectiveCamera;
    const wide = size.width / size.height;
    zoomWorld(dt);
    r.move(cam, dt, wide < 1);
    const group = layer.current!;
    group.position.copy(cam.position);
    group.quaternion.copy(cam.quaternion);
    const units = (2 * depth * Math.tan((cam.fov * Math.PI) / 360)) / size.height;
    const warpBoost = Math.exp(-((p - 1.56) ** 2) * 30) + Math.exp(-((p - 3.54) ** 2) * 36);
    const warp = rockets.current!;
    warp.visible = warpBoost > 0.015 || time < 1;
    warp.material.opacity = Math.max(
      warpBoost * (0.25 + flight.velocity * 0.45),
      0.36 * (1 - smoothstep(time, 0, 0.86)),
    );
    warp.position.z = 2 * Math.sin((p - 1.56) * 5.8);
    r.cloud.setDrawRange(0, density[level]);
    r.dust.uniforms.time.value = time;
    r.dust.uniforms.boost.value = warpBoost;
    r.dust.uniforms.pull.value = Math.exp(-((p - 3.24) ** 2) * 12);
    const debris = rocks.current!;
    debris.visible = p > 1.22 && p < 2.66;
    debris.rotation.z = 0.28 + time * 0.008 + p * 0.22;
    debris.scale.setScalar(smoothstep(p, 1.22, 1.63) * (1 - smoothstep(p, 2.3, 2.66)));
    const hole = lens.current!;
    hole.visible = p > 2.38 && p < 3.65;
    if (hole.visible) {
      const u = r.lens.uniforms;
      u.time.value = time;
      u.aspect.value = wide;
      u.rich.value = 0.6 + level * 0.18;
      u.approach.value =
        Math.min(1, wide * 1.26) *
        (0.35 + smoothstep(p, 2.42, 3.1) * 0.98 + smoothstep(p, 3.1, 3.63) ** 3 * 10);
      u.opacity.value = smoothstep(p, 2.38, 2.93) * (1 - smoothstep(p, 3.39, 3.65));
    }
    const body = worlds.current;
    for (let i = 0; i < body.length; i++) {
      const obj = body[i],
        anchor = anchors.current[i];
      if (!obj || !anchor) continue;
      obj.visible = i === 0 ? p > 0.22 && p < 1.78 : p > 1.22 && p < 2.78;
      if (!obj.visible) continue;
      const rect = anchor.getBoundingClientRect();
      const x = rect.left + rect.width / 2,
        y = rect.top + rect.height / 2;
      if (
        x < size.width * 0.045 ||
        x > size.width * 0.955 ||
        rect.bottom < 0 ||
        rect.top > size.height
      ) {
        obj.visible = false;
        continue;
      }
      const globe = r.globes[i],
        u = globe.uniforms;
      const selected = i !== 0 && i - 1 === flight.selected;
      const z = selected ? flight.zoom ** 2 : 0;
      const radius = rect.width * 0.5 * units;
      const hover = i !== 0 && i - 1 === flight.hover;
      u.focus.value = damp(u.focus.value, hover ? 1 : 0, 8, dt);
      u.time.value = time;
      u.detail.value = level * 0.5;
      const blend = i === 0 ? smoothstep(p, 0.22, 0.85) * (1 - smoothstep(p, 1.25, 1.76)) : 1;
      u.fade.value = blend * (selected ? 1 : 1 - flight.zoom * 0.96);
      obj.scale.setScalar(radius * (1 + u.focus.value * 0.06) * (i ? 1 : 1 + (p - 1) * 0.3));
      obj.position.set(
        (x - size.width / 2) * units * (1 - z),
        (0.5 * size.height - y) * units * (1 - z),
        -depth + z * (depth - radius * 1.48),
      );
      obj.rotation.z = i === 0 ? 0.28 : -0.22 + i * 0.13;
      obj.children[0].rotation.y =
        -2.91 + time * (i ? 0.043 : 0.024) + p * (i ? 0.25 : 1.36) + flight.x * 0.075;
      if (i === 0 && moon.current) {
        const angle = time * 0.085 + p * 1.3;
        moon.current.position.set(
          Math.cos(angle) * (wide < 1 ? 1.18 : 1.35),
          0.48 + Math.sin(angle) * 0.48,
          Math.sin(angle) * 1.15,
        );
        moon.current.scale.setScalar(0.073 * blend);
      }
    }
    const lab = station.current!;
    lab.visible = p > 5.28 && p < 6.8;
    if (lab.visible && stationAnchor.current) {
      const rect = stationAnchor.current.getBoundingClientRect();
      lab.position.set(
        (rect.left + rect.width / 2 - size.width / 2) * units,
        (size.height / 2 - rect.top - rect.height / 2) * units,
        -depth,
      );
      lab.rotation.set(0.07 * Math.sin(time * 0.35), flight.x * 0.3, 0.54 + p * 0.09);
      lab.scale.setScalar(rect.width * units * 0.42);
    }
    if (!document.documentElement.dataset.rendered) document.documentElement.dataset.rendered = 'true';
  });
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 5, 3]} intensity={3.1} />
      <directionalLight position={[4, -1, -3]} intensity={2.6} color="#65c5ff" />
      <Atmosphere terrain={r.terrain} />
      <points geometry={r.cloud} material={r.dust} frustumCulled={false} />
      <group ref={layer}>
        <OuterOrbit />
        <lineSegments ref={rockets} geometry={r.warp} frustumCulled={false}>
          <lineBasicMaterial transparent color="#92ceff" depthWrite={false} />
        </lineSegments>
        <instancedMesh ref={rocks} args={[undefined, undefined, 125]} frustumCulled={false}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#687380" flatShading />
        </instancedMesh>
        {r.globes.map((material, i) => (
          <group
            key={i}
            ref={(node) => {
              worlds.current[i] = node;
            }}
            visible={false}
          >
            <mesh geometry={geometry} material={material} />
            {i === 0 ? (
              <mesh ref={moon} geometry={geometry}>
                <meshStandardMaterial color="#b7bfca" roughness={0.85} />
              </mesh>
            ) : null}
            {i > 0 && ['metal', 'gas', 'network'].includes(projects[i - 1].surface) && (
              <group rotation={[1.33, 0.27, 0]}>
                {[
                  [1.17, 1.22],
                  [1.26, 1.275],
                  [1.32, 1.49],
                ].map(([inner, outer]) => (
                  <mesh key={inner}>
                    <ringGeometry args={[inner, outer, 96]} />
                    <meshBasicMaterial
                      transparent
                      opacity={0.49}
                      side={T.DoubleSide}
                      color={projects[i - 1].color}
                    />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        ))}
        <group ref={station}>
          <Station />
        </group>
      </group>
      <mesh ref={lens} material={r.lens} frustumCulled={false} renderOrder={20}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    </>
  );
}
// Canvas owns the pixel ratio. An imperative override is lost when its parent rerenders.
function viewportBudget() {
  return { area: Math.max(1, innerWidth * innerHeight), ratio: window.devicePixelRatio };
}

export default function Universe() {
  const level = useExperience((s) => s.level);
  const [viewport, setViewport] = useState(viewportBudget);
  useEffect(() => {
    const measure = () => setViewport(viewportBudget());
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const dpr = Math.min(
    [0.75, 1, 1.45, 2][level],
    viewport.ratio,
    Math.sqrt([1100000, 2600000, 4600000, 8000000][level] / viewport.area),
  );
  return (
    <Canvas
      frameloop="never"
      dpr={dpr}
      camera={{ near: 0.08, far: 130, fov: 43 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
    >
      <Content />
    </Canvas>
  );
}
