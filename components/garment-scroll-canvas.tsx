"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef, Component, type ErrorInfo, type ReactNode } from "react";
import * as THREE from "three";

type SceneProps = { progress: React.MutableRefObject<number>; reducedMotion: boolean };

const palette = ["#25282a", "#777b78", "#d4d0c8"];
const fabrics = palette.map((color) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.88, metalness: 0, sheen: 0.34, sheenRoughness: 0.82,
  sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.24),
  side: THREE.DoubleSide,
}));

const steel = new THREE.MeshStandardMaterial({ color: "#aeb5b8", metalness: 0.88, roughness: 0.24 });
const wood = new THREE.MeshStandardMaterial({ color: "#5d5144", roughness: 0.5 });

function makeShirt() {
  const s = new THREE.Shape();
  s.moveTo(-0.31, 1.02);
  s.lineTo(-0.67, 0.78);
  s.lineTo(-0.52, 0.38);
  s.lineTo(-0.39, 0.48);
  s.lineTo(-0.39, -1.08);
  s.quadraticCurveTo(0, -1.14, 0.39, -1.08);
  s.lineTo(0.39, 0.48);
  s.lineTo(0.52, 0.38);
  s.lineTo(0.67, 0.78);
  s.lineTo(0.31, 1.02);
  s.lineTo(0.18, 1.12);
  s.lineTo(-0.18, 1.12);
  s.closePath();
  const geometry = new THREE.ExtrudeGeometry(s, {
    depth: 0.075, bevelEnabled: true, bevelSegments: 5,
    steps: 1, bevelSize: 0.028, bevelThickness: 0.025, curveSegments: 12,
  });
  geometry.translate(0, -0.12, 0);
  geometry.computeVertexNormals();
  return geometry;
}

const shirtGeometry = makeShirt();

function Hanger() {
  const hook = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.02, 0.04), new THREE.Vector3(0, 1.27, 0.04),
      new THREE.Vector3(0.08, 1.34, 0.04), new THREE.Vector3(0.12, 1.27, 0.04),
      new THREE.Vector3(0.12, 1.21, 0.04),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.012, 8, false);
  }, []);
  const shoulders = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.57, 1.0, 0.02), new THREE.Vector3(-0.34, 1.13, 0.02),
      new THREE.Vector3(0, 1.2, 0.02), new THREE.Vector3(0.34, 1.13, 0.02),
      new THREE.Vector3(0.57, 1.0, 0.02),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.014, 8, false);
  }, []);
  return <group><mesh geometry={hook} material={steel}/><mesh geometry={shoulders} material={wood}/></group>;
}

function Garment({ index, progress }: { index: number; progress: number }) {
  const group = useRef<THREE.Group>(null);
  const material = fabrics[index % fabrics.length];
  const folds = useMemo(() => {
    const lines: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) {
      const x = -0.27 + i * 0.09;
      const points = [
        new THREE.Vector3(x, 0.48, 0.102),
        new THREE.Vector3(x + 0.025, 0.1, 0.108),
        new THREE.Vector3(x - 0.018, -0.36, 0.108),
        new THREE.Vector3(x + 0.012, -0.92, 0.102),
      ];
      lines.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, 0.0028, 5, false));
    }
    return lines;
  }, []);
  useFrame((_, delta) => {
    if (!group.current) return;
    const p = progress;
    const focus = THREE.MathUtils.smoothstep(p, 0.2, 0.58) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.96));
    const baseX = (index - 1) * 1.12;
    const targetX = THREE.MathUtils.lerp(baseX, index === 1 ? 0 : baseX * 1.75, focus);
    const targetZ = index === 1 ? 0.25 + focus * 2.05 : -0.35 - Math.abs(index - 1) * 0.1;
    const targetY = index === 1 ? focus * 0.16 : 0;
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, targetX, 4.5, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, targetY, 4.5, delta);
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, targetZ, 4.5, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, index === 1 ? -0.12 + focus * 0.5 : (index - 1) * -0.12, 4, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, index === 1 ? -focus * 0.035 : 0, 4, delta);
    const scale = index === 1 ? 1 + focus * 0.2 : 1 - focus * 0.08;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, scale, 4, delta));
  });
  return <group ref={group} position={[(index - 1) * 1.12, 0, -0.35}>
    <Hanger/>
    <mesh geometry={shirtGeometry} material={material} castShadow receiveShadow/>
    <mesh position={[0, 0.82, 0.088]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.17, 0.025, 8, 40, Math.PI]}/>
      <meshStandardMaterial color={palette[index % palette.length]} roughness={0.85}/>
    </mesh>
    {folds.map((geometry, i) => <mesh key={i} geometry={geometry}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.075}/>
    </mesh>)}
  </group>;
}

function RailScene({ progress, reducedMotion }: SceneProps) {
  const rail = useRef<THREE.Group>(null);
  const cameraTarget = useRef(new THREE.Vector3(0, 0, 0));
  useFrame(({ camera }, delta) => {
    const p = reducedMotion ? 0.48 : progress.current;
    const focus = THREE.MathUtils.smoothstep(p, 0.2, 0.58) * (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.96));
    const closing = THREE.MathUtils.smoothstep(p, 0.78, 0.98);
    const x = THREE.MathUtils.lerp(0, 0.05, focus);
    const z = THREE.MathUtils.lerp(7.2, 5.1, focus) + closing * 0.3;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 3.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.1 + focus * 0.05, 3.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3.2, delta);
    cameraTarget.current.set(0, -0.02, 0);
    camera.lookAt(cameraTarget.current);
    if (rail.current) {
      rail.current.rotation.y = THREE.MathUtils.damp(rail.current.rotation.y, -0.08 + focus * 0.18, 3, delta);
      rail.current.position.y = THREE.MathUtils.damp(rail.current.position.y, closing * -0.08, 3, delta);
    }
  });
  return <>
    <ambientLight intensity={0.62}/>
    <spotLight position={[0, 5, 5]} intensity={95} angle={0.48} penumbra={0.9} castShadow shadow-mapSize={[1024,1024]}/>
    <areaLightFallback/>
    <group ref={rail}>
      <mesh position={[0, 1.47, -0.12]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 3.5, 32]}/>
        <meshStandardMaterial color="#777f82" metalness={0.9} roughness={0.22}/>
      </mesh>
      {[-1.68, 1.68].map(x => <mesh key={x} position={[x, 1.47, -0.12]}>
        <cylinderGeometry args={[0.07,0.07,0.08,24]}/>
        <primitive object={steel}/>
      </mesh>)}
      {[0,1,2].map(i => <Garment key={i} index={i} progress={reducedMotion ? 0.48 : progress.current}/>)}
    </group>
    <mesh position={[0,-1.55,-0.8]} rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[200,200]}/>
      <meshStandardMaterial color="#101214" roughness={0.92}/>
    </mesh>
    <ContactShadows position={[0,-1.5,0]} opacity={0.3} scale={8} blur={2.8} far={4}/>
    <Environment resolution={128}>
      <Lightformer form="rect" intensity={4} position={[0,4,-3]} scale={[7,2,1]}/>
      <Lightformer form="strip" intensity={2.5} position={[-4,1,2]} scale={[1,5,1]}/>
      <Lightformer form="strip" intensity={2.5} position={[4,1,1]} scale={[1,5,1]}/>
    </Environment>
  </>;
}

function areaLightFallback() {
  return <pointLight position={[-3,1,3]} intensity={16} color="#c7d0d5"/>;
}

export default function GarmentScrollCanvas({ active, progress, reducedMotion }: { active: boolean; progress: React.MutableRefObject<number>; reducedMotion: boolean }) {
  return <Canvas
    frameloop={active && !reducedMotion ? "always" : "demand"}
    dpr={[1, 1.35]}
    shadows
    camera={{ position: [0,0.1,7.2], fov: 34, near: 0.1, far: 40 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; }}
  >
    <RailScene progress={progress} reducedMotion={reducedMotion}/>
  </Canvas>;
}
