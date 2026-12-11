'use client';
import {useEffect,useRef} from 'react';
export default function DataField(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const canvas=ref.current;if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,frame=0,visible=true,t=0;let mx=0,my=0,tx=0,ty=0;
 const pts=Array.from({length:1800},(_,i)=>{const a=i*2.39996323,b=Math.acos(1-2*(i+.5)/1800);return [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]});
 function draw(){if(!ctx)return;frame=0;if(!visible||document.hidden)return;ctx.clearRect(0,0,w,h);mx+=(tx-mx)*.045;my+=(ty-my)*.045;const s=Math.min(w,h)*.37;const angle=t*.24+mx*.6;
 for(let i=0;i<pts.length;i++){const [x,y,z]=pts[i];const a=x*Math.cos(angle)-z*Math.sin(angle),b=x*Math.sin(angle)+z*Math.cos(angle);const wave=1+.12*Math.sin(y*8+t)*Math.cos(a*5);const depth=2.8/(3.2-b);const px=w/2+a*s*wave*depth,py=h/2+(y*Math.cos(my*.3)-b*Math.sin(my*.3))*s*wave*depth;ctx.fillStyle='rgba(89,217,239,'+(.15+.65*(b+1)/2)+')';ctx.beginPath();ctx.arc(px,py,Math.max(.6,depth*1.25),0,Math.PI*2);ctx.fill();}
 if(!motion.matches){t+=.016;frame=requestAnimationFrame(draw)}}
 function restart(){if(frame)cancelAnimationFrame(frame);frame=0;draw()}
 function resize(){if(!canvas||!ctx)return;const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);restart()}
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;restart()});io.observe(canvas);const move=(e:PointerEvent)=>{if(motion.matches)return;const r=canvas.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5};const leave=()=>{tx=0;ty=0};canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',restart);motion.addEventListener('change',restart);resize();return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',restart);motion.removeEventListener('change',restart)}
 },[]);return <div className="field"><canvas ref={ref} aria-hidden="true"/><span>01 / DATA FIELD — INTERATIVO</span></div>
}