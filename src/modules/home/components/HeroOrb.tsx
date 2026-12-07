'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useInView } from 'motion/react';
import { useMemo, useRef } from 'react';
import { Color, type Mesh, type ShaderMaterial } from 'three';

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying float vWave;

  void main() {
    vec3 p = position;
    float wave =
      sin(p.x * 2.4 + uTime * 0.6) *
      sin(p.y * 2.1 + uTime * 0.5) *
      sin(p.z * 2.7 + uTime * 0.4);
    vWave = wave;
    vNormal = normalize(normalMatrix * normal);
    vec3 displaced = p + normal * wave * 0.18;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying float vWave;

  void main() {
    float t = smoothstep(-0.7, 0.7, vWave + vNormal.y * 0.6);
    vec3 color = mix(uColorA, uColorB, t);
    float rim = pow(1.0 - abs(vNormal.z), 2.0);
    color += rim * 0.35;
    gl_FragColor = vec4(color, 0.55 + rim * 0.4);
    #include <colorspace_fragment>
  }
`;

function Orb() {
  const mesh = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new Color('#5dffff') },
      uColorB: { value: new Color('#ae0ca7') },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta;
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.15;
      mesh.current.rotation.x += delta * 0.05;
    }
  });

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[1.35, 24]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Decorative shader orb. Import ONLY through <HeroOrbLazy>: this module
 * pulls in three.js. Rendering stops while the hero is off-screen.
 */
export function HeroOrb({ className }: { className?: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapper, { margin: '100px' });

  return (
    <div ref={wrapper} aria-hidden className={className}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <Orb />
      </Canvas>
    </div>
  );
}
