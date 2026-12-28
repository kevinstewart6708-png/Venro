"use client";
import {Canvas,useFrame} from "@react-three/fiber";
import {ContactShadows,Environment,Lightformer,PerspectiveCamera} from "@react-three/drei";
import {useEffect,useRef} from "react";
import * as THREE from "three";
const obsidian=new THREE.MeshPhysicalMaterial({color:"#111713",metalness:.32,roughness:.31,clearcoat:.8,clearcoatRoughness:.22});
const graphite=new THREE.MeshPhysicalMaterial({color:"#272e29",metalness:.24,roughness:.48});
const chrome=new THREE.MeshStandardMaterial({color:"#aebbb1",metalness:.9,roughness:.2});
const volt=new THREE.MeshStandardMaterial({color:"#c7ff36",metalness:.45,roughness:.28,emissive:"#526c12",emissiveIntensity:.35});
const skin=new THREE.MeshPhysicalMaterial({color:"#777d74",metalness:.18,roughness:.38,clearcoat:.35});
function Segment({a,b,radius,material}:{a:[number,number,number];b:[number,number,number];radius:number;material:THREE.Material}){const start=new THREE.Vector3(...a);const end=new THREE.Vector3(...b);const direction=new THREE.Vector3().subVectors(end,start);const mesh=useRef<THREE.Mesh>(null);return <mesh ref={mesh} position={start.clone().add(end).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize())} material={material} castShadow><cylinderGeometry args={[radius*.84,radius,direction.length(),16,1]}/></mesh>}
function FashionFigure(){const root=useRef<THREE.Group>(null);const reducedMotion=useRef(false);const leftLeg=useRef<THREE.Group>(null);const rightLeg=useRef<THREE.Group>(null);const leftArm=useRef<THREE.Group>(null);const rightArm=useRef<THREE.Group>(null);useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");reducedMotion.current=media.matches;const update=(event:MediaQueryListEvent)=>{reducedMotion.current=event.matches;};media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[]);useFrame(({clock,pointer})=>{if(reducedMotion.current){if(root.current){root.current.position.y=-1.15;root.current.rotation.set(0,0,0);}if(leftLeg.current)leftLeg.current.rotation.x=0;if(rightLeg.current)rightLeg.current.rotation.x=0;if(leftArm.current)leftArm.current.rotation.x=0;if(rightArm.current)rightArm.current.rotation.x=0;return;}const t=clock.elapsedTime*1.55;if(root.current){root.current.position.y=-1.15+Math.abs(Math.sin(t*2))*.055;root.current.rotation.y=Math.sin(t*.45)*.035+pointer.x*.075;root.current.rotation.x=pointer.y*.025;}if(leftLeg.current)leftLeg.current.rotation.x=Math.sin(t)*.38;if(rightLeg.current)rightLeg.current.rotation.x=-Math.sin(t)*.38;if(leftArm.current)leftArm.current.rotation.x=-Math.sin(t)*.2;if(rightArm.current)rightArm.current.rotation.x=Math.sin(t)*.2;});
return <group ref={root} position={[0,-1.15,0]}>
  <group position={[0,2.22,0]}>
    <mesh position={[0,.08,0]} scale={[.17,.24,.16]} material={skin} castShadow><sphereGeometry args={[1,32,32]}/></mesh>
    <mesh position={[0,.27,-.015]} scale={[.19,.12,.18]} material={obsidian} castShadow><sphereGeometry args={[1,24,16]}/></mesh>
    <mesh position={[0,-.19,0]} scale={[.075,.13,.075]} material={chrome}><cylinderGeometry args={[.07,.075,.18,16]}/></mesh>
  </group>
  <group position={[0,1.63,0]}>
    <mesh scale={[.36,.49,.22]} material={obsidian} castShadow><cylinderGeometry args={[.25,.34,.88,32,1]}/></mesh>
    <mesh position={[0,.26,.01]} scale={[1.08,.44,1]} material={graphite} castShadow><sphereGeometry args={[.34,32,20]}/></mesh>
    <mesh position={[0,-.06,.224]} material={chrome}><boxGeometry args={[.34,.018,.012]}/></mesh>
    <mesh position={[0,-.28,.22]} material={volt}><boxGeometry args={[.11,.035,.012]}/></mesh>
    <mesh position={[-.18,-.12,.18]} material={graphite}><boxGeometry args={[.12,.15,.035]}/></mesh>
    <mesh position={[.18,-.12,.18]} material={graphite}><boxGeometry args={[.12,.15,.035]}/></mesh>
  </group>
  <group ref={leftArm} position={[-.35,1.91,0]}>
    <mesh position={[-.045,-.2,0]} rotation={[0,0,-.18]} material={obsidian} castShadow><capsuleGeometry args={[.105,.36,8,16]}/></mesh>
    <mesh position={[-.11,-.53,.01]} rotation={[0,0,-.08]} material={graphite} castShadow><capsuleGeometry args={[.075,.32,8,16]}/></mesh>
    <mesh position={[-.12,-.75,.035]} scale={[.075,.11,.065]} material={skin} castShadow><sphereGeometry args={[1,16,12]}/></mesh>
    <mesh position={[-.06,-.06,0]} rotation={[0,0,-.18]} material={graphite}><boxGeometry args={[.24,.16,.24]}/></mesh>
  </group>
  <group ref={rightArm} position={[.35,1.91,0]}>
    <mesh position={[.045,-.2,0]} rotation={[0,0,.18]} material={obsidian} castShadow><capsuleGeometry args={[.105,.36,8,16]}/></mesh>
    <mesh position={[.11,-.53,.01]} rotation={[0,0,.08]} material={graphite} castShadow><capsuleGeometry args={[.075,.32,8,16]}/></mesh>
    <mesh position={[.12,-.75,.035]} scale={[.075,.11,.065]} material={skin} castShadow><sphereGeometry args={[1,16,12]}/></mesh>
    <mesh position={[.06,-.06,0]} rotation={[0,0,.18]} material={graphite}><boxGeometry args={[.24,.16,.24]}/></mesh>
  </group>
  <group ref={leftLeg} position={[-.16,1.15,0]}>
    <mesh position={[0,-.36,0]} material={obsidian} castShadow><capsuleGeometry args={[.135,.48,8,16]}/></mesh>
    <mesh position={[0,-.82,.015]} material={graphite} castShadow><capsuleGeometry args={[.105,.42,8,16]}/></mesh>
    <mesh position={[0,-1.1,.095]} material={obsidian} castShadow><boxGeometry args={[.23,.16,.4]}/></mesh>
    <mesh position={[0,-1.025,.2]} material={chrome}><boxGeometry args={[.12,.025,.015]}/></mesh>
    <mesh position={[0,-.62,.11]} material={volt}><boxGeometry args={[.12,.025,.018]}/></mesh>
  </group>
  <group ref={rightLeg} position={[.16,1.15,0]}>
    <mesh position={[0,-.36,0]} material={obsidian} castShadow><capsuleGeometry args={[.135,.48,8,16]}/></mesh>
    <mesh position={[0,-.82,.015]} material={graphite} castShadow><capsuleGeometry args={[.105,.42,8,16]}/></mesh>
    <mesh position={[0,-1.1,.095]} material={obsidian} castShadow><boxGeometry args={[.23,.16,.4]}/></mesh>
    <mesh position={[0,-1.025,.2]} material={chrome}><boxGeometry args={[.12,.025,.015]}/></mesh>
    <mesh position={[0,-.62,.11]} material={volt}><boxGeometry args={[.12,.025,.018]}/></mesh>
  </group>
  <mesh position={[0,1.02,-.03]} material={chrome}><boxGeometry args={[.04,.04,.04]}/></mesh>
</group>}
function Runway(){return <group rotation={[-Math.PI/2,0,0]} position={[0,-1.16,0]}><mesh receiveShadow><planeGeometry args={[13,32]}/><meshStandardMaterial color="#111713" metalness={.48} roughness={.48}/></mesh>{Array.from({length:19},(_,i)=><mesh key={"v"+i} position={[(i-9)*.68,0,.012]}><boxGeometry args={[.009,32,.009]}/><meshBasicMaterial color="#c7ff36" transparent opacity={i===9?.45:.12}/></mesh>)}{Array.from({length:28},(_,i)=><mesh key={"h"+i} position={[0,(i-10)*1.1,.014]}><boxGeometry args={[13,.009,.009]}/><meshBasicMaterial color="#c7ff36" transparent opacity={.1}/></mesh>)}</group>}
function Scene(){return <><PerspectiveCamera makeDefault position={[0,1.2,7.1]} fov={33}/><ambientLight intensity={.6}/><spotLight position={[3,7,4]} intensity={95} angle={.38} penumbra={.9} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}/><spotLight position={[-3,4,-1]} intensity={55} color="#c7ff36" angle={.55} penumbra={1}/><pointLight position={[2,2,-3]} color="#e8f1e8" intensity={22}/><Runway/><FashionFigure/><ContactShadows position={[0,-1.145,0]} opacity={.55} scale={8} blur={2.4}/><Environment resolution={256}><Lightformer form="rect" intensity={2.2} position={[0,5,-5]} scale={[9,5,1]} color="#e7eee5"/><Lightformer form="strip" intensity={3} position={[-4,1,2]} scale={[1,6,1]} color="#c7ff36"/><Lightformer form="strip" intensity={2.4} position={[4,2,2]} scale={[1,6,1]} color="#dce5dc"/><Lightformer form="rect" intensity={1.2} position={[0,-2,3]} scale={[8,2,1]} color="#8a9489"/></Environment></>}
export default function RunwayScene(){return <div className="three-runway"><Canvas shadows dpr={[1,1.5]} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}}><Scene/></Canvas><div className="runway-label">DIGITAL RUNWAY / 001</div></div>}
