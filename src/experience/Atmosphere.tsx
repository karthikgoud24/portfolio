import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { flight } from '@/lib/experience';

// Fit an orthographic sphere to three measured points on the sunrise limb.
// Geometry rotates independently of the distant photographic sky and sun.
const vertexShader = `
  uniform vec4 projection;
  varying vec2 coords;
  varying vec3 world;
  void main(){
    coords=uv;
    world=mat3(modelMatrix)*position;
    gl_Position=vec4(world.xy*projection.xy+projection.zw,0.,1.);
  }
`;
const fragmentShader = `
  varying vec2 coords;
  varying vec3 world;
  uniform vec2 pointer;
  uniform float alpha;
  uniform sampler2D terrain;
  void main(){
    vec3 n=normalize(world);
    float clouds=texture2D(terrain,coords*vec2(32.,16.)).g;
    vec3 light=normalize(vec3(-.36+pointer.x*.09,.93+pointer.y*.05,.22));
    float glint=pow(max(0.,dot(n,light)),64.);
    float glow=pow(1.-n.z,4.);
    vec3 scatter=vec3(.23,.64,1.)*glow;
    vec3 vapor=mix(vec3(.3,.67,1.),vec3(1.,.78,.51),glint);
    vec3 shade=scatter*.38+vapor*(smoothstep(.4,.89,clouds)*.52+glint*.2);
    gl_FragColor=vec4(shade,alpha*smoothstep(.01,.12,n.z));
  }
`;
export function Atmosphere({ terrain }: { terrain: T.Texture }) {
  const mesh = useRef<T.Mesh<T.SphereGeometry, T.ShaderMaterial>>(null);
  const uniforms = useMemo(
    () => ({
      projection: { value: new T.Vector4() },
      pointer: { value: new T.Vector2() },
      alpha: { value: 0 },
      terrain: { value: terrain },
    }),
    [terrain],
  );
  useFrame(({ size }, delta) => {
    const globe = mesh.current!;
    globe.visible = flight.progress < 0.64;
    if (!globe.visible) return;
    const w = size.width,
      h = size.height,
      portrait = w <= h;
    const fraction = portrait ? (w <= 700 ? 0.57 : 0.73) : 1;
    const cover = Math.max(w / 1.777, h * fraction);
    const xOffset = (w - cover * 1.777) * (portrait ? (w <= 700 ? 0.75 : 0.66) : 0.64);
    const yOffset = h * (1 - fraction) + (h * fraction - cover) * (portrait ? 0.5 : 0.46);
    const x = xOffset + 2.804 * cover,
      y = yOffset + 4.276 * cover + (h * 9 * Math.min(1, flight.progress * 1.56)) / 100;
    const radius = 4.122 * cover,
      u = globe.material.uniforms;
    u.projection.value.set((2 * radius) / w, (2 * radius) / h, (x * 2) / w - 1, 1 - (y * 2) / h);
    const pointer = u.pointer.value;
    pointer.x = T.MathUtils.damp(pointer.x, flight.x, 5, delta);
    pointer.y = T.MathUtils.damp(pointer.y, flight.y, 5, delta);
    u.alpha.value = 0.26 * (1 - T.MathUtils.smoothstep(flight.progress, 0, 0.6));
    globe.rotation.y = flight.time * 0.0016 + flight.progress * 0.025;
  });
  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={-5}>
      <sphereGeometry args={[1, 112, 80]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        blending={T.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}

export function OuterOrbit() {
  const orbit = useRef<T.Group>(null);
  useFrame(({ size }) => {
    const group = orbit.current!;
    group.visible = flight.progress > 6.35;
    if (!group.visible) return;
    const t = flight.time * 0.051;
    group.position.set(size.width > size.height ? 5.1 : 1.38, 2.3 - 0.32 * Math.sin(t), -15);
    group.scale.setScalar(0.18 * T.MathUtils.smoothstep(flight.progress, 6.35, 7));
    group.rotation.z = -0.33 + t * 0.12;
  });
  return (
    <group ref={orbit}>
      <mesh position={[1.5, 2, 0.4]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#584337" roughness={0.87} />
      </mesh>
      <mesh position={[-2.2, 2.3, 0.7]}>
        <sphereGeometry args={[0.36, 20, 16]} />
        <meshStandardMaterial color="#aa9879" />
      </mesh>
    </group>
  );
}
