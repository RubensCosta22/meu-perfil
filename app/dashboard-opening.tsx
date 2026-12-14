'use client';

import {useEffect, useRef, useState} from 'react';
import {Arrow} from './contacts';
import './dashboard-opening.css';

const chapters = [
  {label: 'Registro', title: 'O turno começa no campo.', description: 'A equipe lança as descargas e registra quando a operação parou e voltou.'},
  {label: 'Consolidação', title: 'Quanto tempo o turno perdeu?', description: 'Uma parada das 14h10 às 14h35 vira 25 minutos de manutenção no balanço do turno.'},
  {label: 'Dashboard', title: 'Onde a operação perdeu ritmo?', description: 'O painel reúne produção e paradas para mostrar onde vale investigar primeiro.'},
] as const;

const project = '/projetos/performance-operacional/';

export function DashboardOpening() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(2);

  useEffect(() => {
    const section = root.current!;
    const frame = stage.current!;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let request: number | null = null;

    const update = () => {
      request = null;
      const bounds = section.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - frame.offsetHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / distance));
      frame.style.setProperty('--progress', String(progress));
      setChapter(preference.matches ? 2 : progress < 0.28 ? 0 : progress < 0.62 ? 1 : 2);
    };

    const schedule = () => {
      if (request === null) request = window.requestAnimationFrame(update);
    };

    section.dataset.motion = 'ready';
    update();
    const resize = new ResizeObserver(schedule);
    resize.observe(frame);
    window.addEventListener('scroll', schedule, {passive: true});
    preference.addEventListener('change', schedule);

    return () => {
      if (request !== null) window.cancelAnimationFrame(request);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      preference.removeEventListener('change', schedule);
      delete section.dataset.motion;
    };
  }, []);

  return (
    <section className="dashboard-opening" ref={root} aria-labelledby="dashboard-opening-title">
      <div className="dashboard-stage" ref={stage} data-chapter={chapter}>
        <img className="dashboard-port" src="/cinema/scene0.webp" alt="" fetchPriority="high" />
        <nav aria-label="Principal">
          <a className="signature" href="#inicio" aria-label="Rubens Costa, início">RC<span>.</span></a>
          <a href="#projetos">Projetos</a>
          <a href="#sobre">Sobre</a>
          <a href="#contato">Contato <Arrow /></a>
        </nav>

        <div className="dashboard-composition">
          <div className="dashboard-copy">
            <p className="dashboard-byline">Rubens Costa</p>
            <h1 id="dashboard-opening-title">Dashboard de<br />performance<br />operacional<span>.</span></h1>
            <div className="dashboard-caption">
              {chapters.map(({label, title, description}, index) => (
                <div key={label} aria-hidden={chapter !== index}>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </div>

          <figure className="dashboard-visual" aria-label="Demonstração do registro e do painel operacional">
            <div className="dashboard-device">
              <div className="dashboard-device-bar">
                <b>Terminal Demo</b>
                <span>{chapter === 2 ? 'Painel do turno' : 'Relatório de descarga'}</span>
              </div>
              <div className="dashboard-device-screen">
                <img className="dashboard-record" src="/showcase/operacional-turno.webp"
                  width="1400" height="741" alt="Relatório com lançamentos de descargas e paradas"
                  aria-hidden={chapter === 2} />
                <img className="dashboard-result" src="/showcase/operacional-dashboard.webp"
                  width="1400" height="839" alt="Painel com indicadores de descarga, produtividade e principais paradas"
                  aria-hidden={chapter !== 2} />
              </div>
            </div>
            <div className="dashboard-calculation" aria-hidden={chapter !== 1}>
              <p>Parada para manutenção</p>
              <div className="dashboard-time"><b>14h10</b><b>14h35</b></div>
              <div className="dashboard-time-labels"><span>Início</span><span>Retorno</span></div>
              <strong>25 min</strong>
              <p>Tempo parado</p>
            </div>
            <figcaption>Dados demonstrativos</figcaption>
          </figure>
        </div>

        <div className="dashboard-dock">
          <ol className="dashboard-chapters" aria-label="Etapas do projeto">
            {chapters.map(({label}, index) => (
              <li key={label} aria-current={chapter === index ? 'step' : undefined}>{label}</li>
            ))}
          </ol>
          <p className="dashboard-scroll-hint"><span aria-hidden="true">↓</span> Role para acompanhar</p>
          <a className="dashboard-cta" href={project}>Explorar o projeto <Arrow /></a>
        </div>
      </div>
    </section>
  );
}
