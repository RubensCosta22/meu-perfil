'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DataField from './data-field';
import Pipeline from './pipeline';
import ProjectPreview, { projects } from './project-preview';
import './home.css';

const filters = ['Todos', 'Dashboards', 'Aplicações', 'Engenharia de dados'];
const values = [12, 14, 13, 16, 15, 14, 17, 15, 13, 16, 14, 17];
const commands: Record<string, string> = {
  help: 'help · about · skills · projects · clear',
  about: 'Rubens Costa · Engenharia de dados, BI e automação.',
  skills: 'Python, SQL, Power BI, ETL e React.',
  projects: projects.map(project => project.title).join(' · '),
};

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState(filters[0]);
  const [period, setPeriod] = useState('12');
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<string[]>(['Digite help para começar.']);
  const visibleProjects = projects.filter(project => filter === 'Todos' || project.category === filter);
  const sample = values.slice(0, Number(period));
  const total = sample.reduce((sum, value) => sum + value, 0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.matchMedia(root);
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(root);
      gsap.fromTo('.hero-copy', { y: 20 }, { y: 0, duration: 0.8, ease: 'power3.out' });
      gsap.to('.scene-grid', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: select('.home-hero')[0], start: 'top top', end: 'bottom top', scrub: true },
      });
      const gallery = select('#projetos')[0];
      gsap.fromTo('.work-intro h2', { y: 24 }, {
        y: 0,
        ease: 'none',
        scrollTrigger: { trigger: gallery, start: 'top 90%', end: 'top 35%', scrub: true },
      });
      for (const item of select('[data-reveal]')) {
        gsap.fromTo(item, { y: 18 }, {
          y: 0, duration: 0.55, ease: 'power2.out',
          scrollTrigger: { trigger: item, start: 'top 94%', once: true },
        });
      }
    });
    return () => motion.revert();
  }, []);

  useEffect(() => {
    const motion = gsap.matchMedia(root);
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(root);
      for (const project of select('.work-feature')) {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: project, start: 'top 96%', end: 'top 56%', scrub: true },
        });
        timeline.fromTo(project.querySelector('.work-copy'), { y: 12 }, { y: 0, ease: 'none' }, 0);
        timeline.fromTo(project.querySelector('.work-figure'), { y: 18 }, { y: 0, ease: 'none' }, 0);
      }
      ScrollTrigger.refresh();
    });
    return () => motion.revert();
  }, [filter]);

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = command.trim().toLowerCase();
    if (!input) return;
    setHistory(previous => input === 'clear'
      ? []
      : [...previous, '> ' + input, Object.hasOwn(commands, input) ? commands[input] : 'Comando desconhecido. Digite help.'].slice(-16));
    setCommand('');
  }

  return (
    <div ref={root} className="home-shell" id="inicio">
      <a className="skip" href="#main">Pular para conteúdo</a>
      <header className="home-header">
        <a className="home-brand" href="#inicio" aria-label="RC.DEV, início">RC<span>.DEV</span></a>
        <nav aria-label="Navegação principal">
          <a href="#projetos">Projetos</a>
          <a href="#sobre">Sobre</a>
          <a href="#lab">Lab</a>
          <a className="header-contact" href="#contato">Contato <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="home-hero" aria-labelledby="hero-title">
          <DataField />
          <div className="hero-copy">
            <p className="home-kicker"><span className="hero-dot" aria-hidden="true" /> Rubens Costa</p>
            <h1 id="hero-title">Do dado bruto<br />à <em>decisão.</em></h1>
            <p className="hero-lead">Desenvolvo sistemas para registrar operações, organizar dados e transformar análises em decisões.</p>
            <a className="home-cta" href="#projetos">Ver projetos <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-footer">Engenharia de dados <span /> BI <span /> Aplicações</div>
        </section>

        <section className="home-work" id="projetos" aria-labelledby="work-title">
          <div className="work-intro">
            <div>
              <p className="home-kicker">Portfólio</p>
              <h2 id="work-title">Projetos<br /><em>selecionados.</em></h2>
            </div>
            <p>Do acompanhamento de uma operação ao planejamento de uma viagem. Veja as interfaces e as decisões por trás de cada projeto.</p>
          </div>
          <div className="work-filters" role="group" aria-label="Filtrar projetos">
            {filters.map(item => (
              <button key={item} type="button" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>
          <p className="home-sr" role="status">{visibleProjects.length} {visibleProjects.length === 1 ? 'projeto exibido' : 'projetos exibidos'}</p>
          <div className="work-gallery">
            {visibleProjects.map(project => <ProjectPreview key={project.slug} project={project} />)}
          </div>
        </section>

        <section className="home-about" id="sobre" aria-labelledby="about-title">
          <p className="home-kicker">Sobre mim</p>
          <div className="about-layout">
            <div>
              <h2 id="about-title">Da operação<br />ao <em>insight.</em></h2>
              <p>Sou Rubens Costa. Trabalho com operações, análise e planejamento. Desenvolvo ferramentas para registrar o que acontece no dia a dia e investigar onde estão os gargalos.</p>
            </div>
            <dl data-reveal>
              <div><dt>Engenharia de dados</dt><dd>Python, SQL, ETL e modelagem analítica</dd></div>
              <div><dt>Análise de negócios</dt><dd>Power BI, indicadores e planejamento financeiro</dd></div>
              <div><dt>Desenvolvimento</dt><dd>React, aplicações web e automação de processos</dd></div>
            </dl>
          </div>
        </section>

        <section className="home-lab" id="lab" aria-labelledby="lab-title">
          <p className="home-kicker">Laboratório</p>
          <h2 id="lab-title">Dados em <em>prática.</em></h2>
          <div className="lab-layout">
            <article className="lab-card">
              <h3>Performance operacional</h3>
              <label htmlFor="period">Período demonstrativo</label>
              <select id="period" value={period} onChange={event => setPeriod(event.target.value)}>
                <option value="7">7 dias</option><option value="12">12 dias</option>
              </select>
              <div className="lab-metrics" aria-live="polite">
                <div><span>Descargas simuladas</span><strong>{(total * 28).toLocaleString('pt-BR')}</strong></div>
                <div><span>Produtividade simulada</span><strong>{(total / sample.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} vag/h</strong></div>
              </div>
              <div className="bars" role="img" aria-label={`Produtividade diária simulada em vagões por hora: ${sample.join(', ')}`}>
                {sample.map((value, index) => <div key={index} style={{ height: value * 5 + '%' }} title={value + ' vag/h'} />)}
              </div>
              <p>Dados sintéticos de demonstração.</p>
            </article>
            <div className="lab-pipeline"><h3>Pipeline ETL</h3><Pipeline /></div>
          </div>
        </section>

        <section className="home-terminal" id="terminal" aria-labelledby="terminal-title">
          <div><p className="home-kicker">Terminal</p><h2 id="terminal-title">Explore por <em>comandos.</em></h2></div>
          <article className="terminal">
            <div aria-live="polite" className="terminal-history">{history.map((line, index) => <p key={index}>{line}</p>)}</div>
            <form onSubmit={run}>
              <label htmlFor="cmd">rc@dev:~$<span className="home-sr"> Comando</span></label>
              <input id="cmd" value={command} onChange={event => setCommand(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={80} />
              <button type="submit">Executar</button>
            </form>
          </article>
        </section>
      </main>

      <footer id="contato" className="home-footer">
        <div><p className="home-kicker">Contato</p><h2>Vamos conversar?</h2></div>
        <div>
          <a href="https://www.linkedin.com/in/rubens-hcosta">LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="https://github.com/RubensCosta22">GitHub <span aria-hidden="true">↗</span></a>
          <a href="#inicio">Voltar ao início <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
