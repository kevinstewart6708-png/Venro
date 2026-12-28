"use client";
import Link from "next/link";
import {useRef,useState} from "react";
import RunwayScene from "@/components/runway-scene";
const pieces=[
 {number:"01",name:"Sneakers",kicker:"STREET / EVERYDAY",copy:"Sculpted form. Everyday movement.",rotation:0},
 {number:"02",name:"Football culture",kicker:"THE BEAUTIFUL GAME",copy:"The energy of the game, beyond the pitch.",rotation:1},
 {number:"03",name:"Match essentials",kicker:"EQUIPMENT / OBJECTS",copy:"Purpose-built details for the beautiful game.",rotation:2},
 {number:"04",name:"Performance",kicker:"MOVE WITH INTENT",copy:"Technical intent, considered in every detail.",rotation:3},
 {number:"05",name:"New expressions",kicker:"THE VÉNRO UNIVERSE",copy:"Discover the next form of the uniform.",rotation:4}
];
export default function HorizontalProductRunway(){
 const track=useRef<HTMLDivElement>(null);const [progress,setProgress]=useState(0);const [active,setActive]=useState(0);
 function sync(){const el=track.current;if(!el)return;const max=el.scrollWidth-el.clientWidth;const p=max>0?el.scrollLeft/max:0;setProgress(p);const card=el.querySelector<HTMLElement>("[data-runway-card]");if(card){const width=card.offsetWidth+24;setActive(Math.min(pieces.length-1,Math.max(0,Math.round(el.scrollLeft/width))));}}
 function move(direction:number){const el=track.current;if(!el)return;const card=el.querySelector<HTMLElement>("[data-runway-card]");el.scrollBy({left:direction*(card?card.offsetWidth+24:360),behavior:"smooth"});}
 return <section className="horizontal-runway shell" aria-label="Horizontal 3D product showcase">
  <div className="horizontal-runway-head"><div><div className="eyebrow">VÉNRO / OBJECTS IN MOTION</div><h2 className="serif">Move through<br/><i>the collection.</i></h2></div><div className="horizontal-runway-controls"><span>{String(active+1).padStart(2,"0")} <i>/</i> {String(pieces.length).padStart(2,"0")}</span><button type="button" aria-label="Previous showcase item" onClick={()=>move(-1)}>←</button><button type="button" aria-label="Next showcase item" onClick={()=>move(1)}>→</button></div></div>
  <div className="horizontal-runway-stage"><div className="horizontal-runway-canvas"><RunwayScene progress={progress}/></div><div className="horizontal-runway-glow" aria-hidden="true"/><div className="horizontal-runway-track" ref={track} onScroll={sync} tabIndex={0} aria-label="Swipe horizontally to explore VÉNRO product categories">{pieces.map((piece,i)=><article data-runway-card key={piece.number} className={i===active?"is-current":""}><div className="horizontal-runway-card-top"><span>{piece.number} / 05</span><span>{piece.kicker}</span></div><div className="horizontal-runway-card-copy"><h3>{piece.name}</h3><p>{piece.copy}</p><Link href="/shop">EXPLORE PIECES ↗</Link></div></article>)}</div><div className="horizontal-runway-hint"><span>DRAG / SWIPE TO EXPLORE</span><span>HORIZONTAL PRODUCT RUNWAY</span></div></div>
 </section>;
}