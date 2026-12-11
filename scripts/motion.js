/* Rubens Costa — Motion enhancement. No external runtime dependencies. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionEnabled = !reduced.matches;
  const headerUpdate = () => document.body.classList.toggle('is-scrolled',window.scrollY>18);
  window.addEventListener('scroll',headerUpdate,{passive:true});headerUpdate();
  const main=document.querySelector('main');
  if(main && !document.querySelector('.skip-link')) {
    main.id ||= 'conteudo';
    const skip=document.createElement('a');skip.className='skip-link';skip.href='#conteudo';skip.textContent='Pular para o conteúdo';
    document.body.prepend(skip);
  }
  const targets=document.querySelectorAll('.hero__text > *, .hero__visual, .sobre-header, .sobre-grid, .timeline-item, .skill-card, .project-card, .wip-card');
  targets.forEach((el,i)=>{el.dataset.reveal='';el.style.setProperty('--reveal-delay',Math.min(i%6,4)*75+'ms')});
  if(motionEnabled && 'IntersectionObserver' in window){
    document.body.classList.add('motion-ready');
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -20px 0px'});
    targets.forEach(el=>observer.observe(el));
  }else targets.forEach(el=>el.classList.add('is-visible'));
  const filters=document.querySelectorAll('.filter-tab');
  const cards=document.querySelectorAll('.projects-grid .project-card');
  if(filters.length && cards.length) {
    const classify=(card)=>{
      const s=card.textContent.toLowerCase();
      return { 'Power BI':/power bi|dax/.test(s),'SQL / Python':/python|pandas|sql|etl/.test(s),'Financeiro':/budget|forecast|financeiro|financeira|custos|orçamento|variações/.test(s) };
    };
    filters.forEach(btn=>{
      btn.type='button';btn.setAttribute('aria-pressed',String(btn.classList.contains('active')));
      btn.addEventListener('click',()=>{
        const name=btn.textContent.trim();
        filters.forEach(x=>{const active=x===btn;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active))});
        cards.forEach(card=>{card.hidden=name!=='Todos'&&!classify(card)[name]});
        const wip=document.querySelector('.projects-grid .wip-card');if(wip)wip.hidden=name!=='Todos';
      });
    });
  }
  const hero=document.querySelector('.hero');
  const profile=document.querySelector('.perfil-card');
  if(hero && profile && motionEnabled && matchMedia('(pointer:fine)').matches){
    hero.addEventListener('pointermove',e=>{
      const r=hero.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      profile.style.transform=`rotateY(${x*5}deg) rotateX(${-y*5}deg)`;
    });
    hero.addEventListener('pointerleave',()=>profile.style.transform='');
  }
  if(!hero || !motionEnabled)return;
  const canvas=document.createElement('canvas');
  canvas.className='hero__network';canvas.setAttribute('aria-hidden','true');hero.prepend(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  let width=0,height=0,points=[],mouse={x:-999,y:-999},frame=0,inView=true;
  const resize=()=>{
    const r=hero.getBoundingClientRect();width=r.width;height=r.height;
    const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(65,Math.max(20,Math.round(width*height/14500)));
    points=Array.from({length:count},()=>({x:width*(.35+Math.random()*.64),y:Math.random()*height,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35}));
  };
  resize();window.addEventListener('resize',resize,{passive:true});
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mouse={x:e.clientX-r.left,y:e.clientY-r.top}});
  hero.addEventListener('pointerleave',()=>mouse={x:-999,y:-999});
  document.addEventListener('visibilitychange',()=>{inView=!document.hidden;if(inView&&!frame)frame=requestAnimationFrame(draw)});
  const vis=new IntersectionObserver(es=>{inView=es[0]?.isIntersecting&&!document.hidden;if(inView&&!frame)frame=requestAnimationFrame(draw)});
  vis.observe(hero);
  function draw(){
    frame=0;if(!inView)return;
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<points.length;i++){
      const p=points[i];p.x+=p.vx;p.y+=p.vy;
      if(p.x<width*.35||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1;
      for(let j=i+1;j<points.length;j++){
        const q=points[j],dist=Math.hypot(p.x-q.x,p.y-q.y);
        if(dist<110){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(0,212,255,${.19*(1-dist/110)})`;ctx.stroke();}
      }
      const dm=Math.hypot(p.x-mouse.x,p.y-mouse.y);
      if(dm<120){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.strokeStyle=`rgba(0,212,255,${.32*(1-dm/120)})`;ctx.stroke();}
      ctx.beginPath();ctx.arc(p.x,p.y,dm<80?2.2:1.4,0,Math.PI*2);ctx.fillStyle=dm<80?'#9fefff':'#2786a8';ctx.fill();
    }
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
})();
