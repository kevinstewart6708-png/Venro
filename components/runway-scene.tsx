"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const obsidian = new THREE.MeshPhysicalMaterial({ color: "#101512", metalness: .42, roughness: .3, clearcoat: 1, clearcoatRoughness: .16 });
const graphite = new THREE.MeshPhysicalMaterial({ color: "#303a33", metalness: .22, roughness: .43, clearcoat: .7 });
const chrome = new THREE.MeshStandardMaterial({ color: "#b9c5bb", metalness: .94, roughness: .16 });
const volt = new THREE.MeshStandardMaterial({ color: "#b9c5cb", metalness: .78, roughness: .22, emissive: "#4c5960", emissiveIntensity: .18 });
const fabric = new THREE.MeshPhysicalMaterial({ color: "#dce4dc", metalness: .08, roughness: .72, sheen: 1, sheenColor: "#b9c5cb", side: THREE.DoubleSide });
const rubber = new THREE.MeshStandardMaterial({ color: "#080b09", roughness: .82 });

function Sneaker({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, -.43, .04]} castShadow receiveShadow material={rubber}><boxGeometry args={[1.62, .2, .72]}/></mesh>
    <mesh position={[0, -.29, .02]} castShadow material={chrome}><boxGeometry args={[1.55, .12, .68]}/></mesh>
    <mesh position={[-.02, -.08, 0]} castShadow material={obsidian}><capsuleGeometry args={[.29, .95, 8, 20]}/></mesh>
    <mesh position={[.48, -.1, .01]} rotation={[0, 0, -.16]} material={graphite}><boxGeometry args={[.5, .38, .62]}/></mesh>
    <mesh position={[-.48, -.1, .01]} rotation={[0, 0, .13]} material={graphite}><boxGeometry args={[.48, .34, .62]}/></mesh>
    <mesh position={[0, .08, .02]} material={fabric}><boxGeometry args={[.62, .025, .5]}/></mesh>
    {[-.23,-.08,.07,.22].map((x)=><mesh key={x} position={[x,.03,.326]} rotation={[0,0,-.16]} material={chrome}><boxGeometry args={[.2,.025,.018]}/></mesh>)}
    <mesh position={[.69,-.24,.02]} material={volt}><boxGeometry args={[.035,.08,.52]}/></mesh>
    <mesh position={[-.7,-.22,.02]} material={volt}><boxGeometry args={[.035,.055,.48]}/></mesh>
  </group>;
}

function Jersey() {
  const shape = new THREE.Shape();
  shape.moveTo(-.48,.62); shape.lineTo(-.84,.48); shape.lineTo(-1.08,.02); shape.lineTo(-.78,-.16);
  shape.lineTo(-.62,.12); shape.lineTo(-.62,-.82); shape.lineTo(.62,-.82); shape.lineTo(.62,.12);
  shape.lineTo(.78,-.16); shape.lineTo(1.08,.02); shape.lineTo(.84,.48); shape.lineTo(.48,.62);
  shape.quadraticCurveTo(0,.35,-.48,.62);
  return <group position={[0,-.03,0]} rotation={[0,-.2,0]}>
    <mesh castShadow material={fabric}><extrudeGeometry args={[shape,{depth:.1,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035}]}/></mesh>
    <mesh position={[0,.42,.15]} material={obsidian}><torusGeometry args={[.2,.045,12,40]}/></mesh>
    <mesh position={[0,-.06,.14]} material={volt}><boxGeometry args={[.7,.025,.015]}/></mesh>
    <mesh position={[0,-.32,.14]} material={chrome}><boxGeometry args={[.46,.018,.015]}/></mesh>
    <mesh position={[0,.12,.15]} material={obsidian}><boxGeometry args={[.28,.34,.018]}/></mesh>
  </group>;
}

function Football() {
  const ball = useRef<THREE.Group>(null);
  useFrame(({clock})=>{ if(ball.current){ ball.current.rotation.y=clock.elapsedTime*.32; ball.current.rotation.z=Math.sin(clock.elapsedTime*.4)*.12; }});
  return <group ref={ball}>
    <mesh castShadow material={fabric}><icosahedronGeometry args={[.68,4]}/></mesh>
    {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[Math.cos(a)*.48,Math.sin(a)*.32,Math.sin(a*2)*.28]} rotation={[a*.4,a,0]} material={obsidian}><circleGeometry args={[.12,5]}/></mesh>;})}
    <mesh scale={1.015} material={chrome}><icosahedronGeometry args={[.68,1]}/></mesh>
  </group>;
}

function ProductDisplay({progress=0,carousel=false}:{progress?:number;carousel?:boolean}) {
  const group=useRef<THREE.Group>(null);
  const reduced=useRef(false);
  useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");reduced.current=media.matches;const update=(e:MediaQueryListEvent)=>{reduced.current=e.matches;};media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[]);
  useFrame(({clock,pointer})=>{
    if(!group.current)return;
    const t=clock.elapsedTime;
    group.current.rotation.y=(reduced.current?-.12:Math.sin(t*.22)*.18+pointer.x*.08)+(carousel?progress*.55:0);
    group.current.position.y=(reduced.current?-.1:Math.sin(t*.8)*.07)+Math.sin(progress*Math.PI*2)*.08;
    group.current.position.x=carousel?-progress*3.1:0;
  });
  return <group ref={group} position={[0,-.12,0]}>
    <group position={[0,.05,.25]} rotation={[-.12,-.32,.08]} scale={1.18}><Sneaker/></group>
    <group position={carousel?[1.58,.05,-.55]:[-1.58,.05,-.55]} rotation={[.02,.34,-.08]} scale={.68}><Jersey/></group>
    <group position={carousel?[3.16,.12,-.5]:[1.55,.12,-.5]} scale={.82}><Football/></group>
    <mesh position={[0,-.86,0]} material={chrome}><cylinderGeometry args={[1.55,1.75,.16,96]}/></mesh>
    <mesh position={[0,-.97,0]} material={obsidian}><cylinderGeometry args={[1.75,1.82,.08,96]}/></mesh>
    <mesh position={[0,-.77,0]} material={volt}><torusGeometry args={[1.56,.012,8,96]}/></mesh>
  </group>;
}

function Runway() {
  return <group rotation={[-Math.PI/2,0,0]} position={[0,-1.16,0]}>
    <mesh receiveShadow><planeGeometry args={[13,32]}/><meshStandardMaterial color="#111713" metalness={.48} roughness={.48}/></mesh>
    {Array.from({length:19},(_,i)=><mesh key={"v"+i} position={[(i-9)*.68,0,.012]}><boxGeometry args={[.009,32,.009]}/><meshBasicMaterial color="#b9c5cb" transparent opacity={i===9?.45:.12}/></mesh>)}
    {Array.from({length:28},(_,i)=><mesh key={"h"+i} position={[0,(i-10)*1.1,.014]}><boxGeometry args={[13,.009,.009]}/><meshBasicMaterial color="#c7ff36" transparent opacity={.1}/></mesh>)}
  </group>;
}

function Scene({progress=0,carousel=false}:{progress?:number;carousel?:boolean}) {
  return <>
    <PerspectiveCamera makeDefault position={[0,1.05,7.6]} fov={35}/>
    <ambientLight intensity={.65}/>
    <spotLight position={[3,7,4]} intensity={95} angle={.38} penumbra={.9} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}/>
    <spotLight position={[-3,4,-1]} intensity={55} color="#c7ff36" angle={.55} penumbra={1}/>
    <pointLight position={[2,2,-3]} color="#e8f1e8" intensity={22}/>
    <Runway/><ProductDisplay progress={progress} carousel={carousel}/>
    <ContactShadows position={[0,-1.145,0]} opacity={.55} scale={8} blur={2.4}/>
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={2.2} position={[0,5,-5]} scale={[9,5,1]} color="#e7edf0"/>
      <Lightformer form="strip" intensity={3} position={[-4,1,2]} scale={[1,6,1]} color="#c7ff36"/>
      <Lightformer form="strip" intensity={2.4} position={[4,2,2]} scale={[1,6,1]} color="#dce5ea"/>
      <Lightformer form="rect" intensity={1.2} position={[0,-2,3]} scale={[8,2,1]} color="#8a9489"/>
    </Environment>
  </>;
}

export default function RunwayScene({progress=0,carousel=false}:{progress?:number;carousel?:boolean}) {
  return <div className="three-runway">
    <Canvas shadows dpr={[1,1.5]} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}}>
      <Scene progress={progress} carousel={carousel}/>
    </Canvas>
    <div className="runway-label">VÉNRO / OBJECTS IN MOTION</div>
  </div>;
}
