'use client';

import {useEffect, useRef, useState} from 'react';
import {operationalDemoUrl, trainingReportUrl} from './cases';
import {Story, Inspection} from './story';
import './home.css';

function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <polyline points="5,5 19,5 19,19" /><line x1="4" y1="20" x2="19" y2="5"/>
  </svg>;
}

function Training() {
  const [load, setLoad] = useState(35);
  const samples = [20,25,24,30,28,32,load];
  const points = samples.map((kg,i) => [5+i*51, 140-kg*2.6]);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    const film = video.current!;
    if (paused) { film.pause(); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) film.play().catch(() => setPaused(true));
      else film.pause();
    });
    observer.observe(film);
    return () => observer.disconnect();
  }, [paused]);

  return <section className="feature gym" aria-label="Treino e análise de dados">
    <video ref={video} poster="/cinema/treino.webp" src="/cinema/treino.webm"
      muted loop playsInline preload="none" aria-hidden="true" />
    <button className="play" onClick={() => setPaused(!paused)}>{paused ? 'Reproduzir vídeo' : 'Pausar vídeo'}</button>
    <div className="caption">
      <h2><a href="/projetos/rhc-training/">RHC<br/>Training <Arrow/></a></h2>
      <p>Registre cargas e repetições. Acompanhe sua evolução.</p>
    </div>
    <div className="training-demo">
      <div className="phone">
        <strong>Supino</strong>
        <label htmlFor="weight">Carga de exemplo</label>
        <output htmlFor="weight">{load} kg</output>
        <input type="range" id="weight" min="15" max="50" step="1" value={load}
          aria-valuetext={load+' kg'} onChange={event => setLoad(Number(event.target.value))}/>
        <span>3 séries × 10 repetições</span>
      </div>
      <div className="analysis">
        <a href="/projetos/rhc-analytics/">Training Analytics <Arrow/></a>
        <svg className="trend" viewBox="0 0 320 114" role="img" aria-label={'Cargas simuladas em sete sessões de supino, em kg: '+samples.join(', ')}>
          <path d={'M'+points.map(point=>point.join(' ')).join(' L')} pathLength="1"/>
          {points.map(([x,y])=><circle key={x} cx={x} cy={y} r="4"/>)}
        </svg>
        <output>Volume da sessão · {load*30} kg</output>
        <a href={trainingReportUrl} target="_blank" rel="noreferrer">Ver relatório no <span className="keep">Power BI <Arrow/></span></a>
      </div>
    </div>
  </section>;
}

export default function Home(){
  return <div className="folio" id="inicio">
    <a className="jump" href="#projetos">Pular para projetos</a>
    <main>
      <section className="opening">
        <img className="ship" fetchPriority="high" src="/cinema/scene0.webp" alt="Navio graneleiro atracado ao anoitecer"/>
        <nav aria-label="Principal">
          <a className="signature" href="#inicio" aria-label="Rubens Costa">RC<span>.</span></a>
          <a href="#projetos">Projetos</a><a href="#sobre">Sobre</a><a href="#contato">Contato <Arrow/></a>
        </nav>
        <div className="title"><h1>Rubens Costa</h1><p>Dados, tecnologia e operações.</p></div>
        <a className="down" href="#sobre" aria-label="Conheça meu trabalho">↓</a>
      </section>

      <section id="sobre">
        <h2><span aria-hidden="true">✳︎</span> Sobre mim</h2>
        <p>Trabalho com operações, dados e planejamento. Crio ferramentas para descobrir onde o turno perdeu tempo e o que pode melhorar.</p>
      </section>

      <section id="projetos">
        <div className="intro">
          <h2><a href="/projetos/performance-operacional/">Performance<br/>operacional <Arrow/></a></h2>
          <p>Antes, era preciso esperar o fechamento. Agora, cada registro de descarga ou parada atualiza o painel do turno.</p>
        </div>
        <img className="grain-banner" loading="lazy" src="/cinema/graos.webp" alt="Grãos caindo em um vagão"/>
        <Story kind="operation"/>
        <div className="results">
          {['diária','mensal'].map((period,i)=><div key={period}><strong>{i ? 24 : 3} h <span>→</span> tempo real</strong>Consolidação {period}</div>)}
        </div>
        <div className="source"><p>Tempos de consolidação segundo a documentação do projeto. Dados da demonstração fictícios.</p>
          <a href={operationalDemoUrl} target="_blank" rel="noreferrer">Testar dashboard <Arrow/></a>
        </div>
      </section>

      <Training/>
      <section className="analytics-story">
        <h2><a href="/projetos/rhc-analytics/">RHC Training <span className="keep">Analytics <Arrow/></span></a></h2>
        <Story kind="analytics"/>
      </section>
      <a className="feature trip" href="/projetos/h-ntrip/">
        <div className="landscape">
          <img loading="lazy" src="/cinema/scene1.webp" alt=""/>
          <svg viewBox="0 0 1024 512" aria-hidden="true">
            <path pathLength="1" d="M733 511 C805 437 856 375 795 316 S656 215 710 185 S674 138 574 113 S664 64 631 40"/>
          </svg>
        </div>
        <div className="caption"><h2>H-NTrip</h2><p>Roteiro, orçamento e tarefas da viagem em um só lugar.</p></div><div className="travel-shot"><img loading="lazy" src="/showcase/h-ntrip.webp" alt="Minhas viagens no H-NTrip, com datas e orçamentos"/></div><b aria-hidden="true"><Arrow/></b>
      </a>
      <section className="feature inspection">
        <img loading="lazy" src="/cinema/scene2.webp" alt=""/>
        <div className="caption"><h2><a href="/projetos/inspecto/">Inspecto <Arrow/></a></h2><p>Da inspeção em campo ao registro de evidências.</p></div>
        <Inspection/>
      </section>
    </main>
    <footer id="contato">
      <div><h2>Vamos conversar?</h2><a href="https://www.linkedin.com/in/rubens-hcosta/">LinkedIn <Arrow/></a><a href="https://github.com/RubensCosta22">GitHub <Arrow/></a></div>
      <a className="wordmark" href="#inicio" aria-label="Rubens Costa, voltar ao início">Rubens Costa</a>
    </footer>
  </div>;
}
