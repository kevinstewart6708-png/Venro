"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const steel = new THREE.MeshPhysicalMaterial({
  color: "#b9c4cb",
  metalness: 0.82,
  roughness: 0.2,
  clearcoat: 1,
  clearcoatRoughness: 0.13,
  envMapIntensity: 1.2,
});
const darkSteel = new THREE.MeshPhysicalMaterial({
  color: "#252d33",
  metalness: 0.72,
  roughness: 0.28,
  clearcoat: 1,
});

function Monogram() {
  const group = useRef<THREE.Group>(null);
  const shape = useMemo(() => {
    const path = new THREE.Shape();
    path.moveTo(-1.02, 1.12);
    path.lineTo(-0.55, 1.12);
    path.lineTo(0, -0.42);
    path.lineTo(0.55, 1.12);
    path.lineTo(1.02, 1.12);
    path.lineTo(0.19, -1.12);
    path.lineTo(-0.19, -1.12);
    path.closePath();
    return path;
  }, []);
  const geometry = useMemo(
    () =>
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelSegments: 7,
        steps: 1,
        bevelSize: 0.055,
        bevelThickness: 0.055,
        curveSegments: 16,
      }),
    [shape],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      0.12 + pointer.x * 0.19 + Math.sin(t * 0.2) * 0.045,
      3.2,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -0.07 - pointer.y * 0.1,
      3,
      delta,
    );
    group.current.position.y = Math.sin(t * 0.38) * 0.025;
  });

  return (
    <group ref={group} position={[0, 0.02, 0]} rotation={[0.02, -0.22, 0]}>
      <mesh geometry={geometry} material={steel} castShadow receiveShadow />
      <mesh
        position={[0, 0, -0.255]}
        scale={[0.998, 0.998, 1]}
        geometry={geometry}
        material={darkSteel}
      />
    </group>
  );
}

function Orbit() {
  const orbit = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (!orbit.current) return;
    orbit.current.rotation.z = THREE.MathUtils.damp(
      orbit.current.rotation.z,
      0.3 + Math.sin(clock.elapsedTime * 0.16) * 0.035,
      1.2,
      delta,
    );
  });

  return (
    <group ref={orbit}>
      <mesh rotation={[1.16, 0.2, 0.34]}>
        <torusGeometry args={[2.08, 0.018, 12, 160]} />
        <meshStandardMaterial color="#89969f" metalness={0.9} roughness={0.24} />
      </mesh>
      <mesh rotation={[0.4, 1.13, -0.32]}>
        <torusGeometry args={[1.82, 0.012, 10, 140]} />
        <meshStandardMaterial color="#d2dbe0" metalness={0.88} roughness={0.22} />
      </mesh>
    </group>
  );
}

function Scene() {
  return (
    <>
      <perspectiveCamera makeDefault position={[0, 0.12, 6.2]} fov={34} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[3.5, 5, 4]} intensity={2.1} />
      <pointLight position={[-3.8, 1.2, 2.5]} intensity={18} color="#dce7ee" />
      <pointLight position={[3.5, -0.7, -2]} intensity={10} color="#8798a3" />
      <group position={[0, 0.08, 0]}>
        <Orbit />
        <Monogram />
      </group>
      <mesh position={[0, -1.38, 0]} castShadow receiveShadow material={darkSteel}>
        <cylinderGeometry args={[1.22, 1.32, 0.14, 96]} />
      </mesh>
      <mesh position={[0, -1.3, 0]}>
        <torusGeometry args={[1.22, 0.018, 10, 96]} />
        <meshStandardMaterial color="#dce4e9" metalness={0.92} roughness={0.2} />
      </mesh>
      <ContactShadows position={[0, -1.47, 0]} opacity={0.38} scale={7} blur={2.5} far={3} resolution={256} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3.8} position={[0, 4.5, -2]} scale={[7, 2.2, 1]} color="#f4f7f9" />
        <Lightformer form="strip" intensity={3.2} position={[-4, 1, 2]} scale={[1, 5, 1]} color="#d7e1e7" />
        <Lightformer form="strip" intensity={2.8} position={[4, 1.5, 1]} scale={[1, 5.5, 1]} color="#f5f7f8" />
        <Lightformer form="rect" intensity={1.2} position={[0, -3, 2]} scale={[6, 1.2, 1]} color="#7d8b94" />
      </Environment>
    </>
  );
}

export default function BrandWorldCanvas({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "demand"}
      dpr={[1, 1.35]}
      shadows
      camera={{ position: [0, 0.12, 6.2], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Scene />
    </Canvas>
  );
}
