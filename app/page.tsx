'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DataField from './data-field';
import { projects } from './project-preview';
import { cases } from './cases';
import SolutionFlows from './solution-flows';
import './home.css';

const filters = ['Todos', 'Dashboards', 'Aplicações', 'Engenharia de dados'];
const journeys: Record<string, Record<string, string>> = {
  'rhc-training': {
    'Planejar treino': 'Organizar os exercícios e as séries previstas para a sessão.',
    'Registrar séries': 'Registrar carga e repetições efetivamente realizadas.',
    'Salvar histórico': 'Vincular os registros à conta e à sessão de treino.',
    'Acompanhar evolução': 'Consultar o histórico para orientar a progressão de carga.',
  },
  'h-ntrip': {
    'Criar viagem': 'Reunir os participantes em um espaço privado.',
    'Planejar roteiro': 'Organizar os compromissos de cada dia.',
    'Controlar gastos': 'Consultar os gastos junto ao orçamento da viagem.',
    'Compartilhar tarefas': 'Acompanhar os preparativos em um checklist compartilhado.',
    'Organizar memórias': 'Guardar documentos e fotos no espaço da viagem.',
  },
  inspecto: {
    'Definir critérios': 'Preparar o questionário usado para avaliar a inspeção.',
    'Registrar inspeção': 'Associar respostas e evidências aos critérios avaliados.',
    'Calcular pontuação': 'Consolidar as respostas para comparar os critérios.',
    'Analisar evidências': 'Processar a análise assistida em uma fila independente da interface.',
    'Acompanhar resultados': 'Consultar o histórico de inspeções e as não conformidades.',
  },
};
const commands: Record<string, string> = {
  help: 'help · about · skills · projects · clear',
  about: 'Rubens Costa · Engenharia de dados, BI e automação.',
  skills: 'Python, SQL, Power BI, ETL e React.',
  projects: projects.map(project => project.title).join(' · '),
};

const decisions: Record<string, [string, string, string]> = {
  'rhc-analytics': ['Preservar o catálogo', 'Até os exercícios nunca executados continuam no histórico de referência.', 'Sessões, execuções e séries têm contagens próprias.'],
  'performance-operacional': ['Aproveitar o histórico', 'Os registros existentes em Excel alimentam a primeira versão do painel.', 'A arquitetura permite migrar o armazenamento para um banco de dados.'],
  'rhc-training': ['Partir das séries realizadas', 'Cada pessoa registra cargas e repetições no seu histórico privado.', 'As repetições realizadas orientam a próxima sugestão de carga.'],
  'h-ntrip': ['Separar cada viagem', 'Documentos e fotos ficam no espaço privado da viagem.', 'O papel de cada participante define seu acesso.'],
  inspecto: ['Manter a inspeção em andamento', 'A análise das evidências entra em uma fila de processamento.', 'A interface continua disponível enquanto a análise é executada.'],
};

function ProjectStory({ project }: { project: typeof projects[number] }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const study = cases.find(item => item.slug === project.slug)!;
  const panel = ['performance-operacional', 'rhc-analytics'].includes(project.slug);
  const capture = project.captures[scene === 1 && project.captures.length > 1 ? 1 : 0];
  const labels = ['O problema', 'O fluxo', 'A decisão', panel ? 'Painel ao vivo' : 'Percurso no aplicativo'];

  useEffect(() => {
    const element = track.current!;
    const screen = stage.current!;
    const header = document.querySelector('.home-header')!;
    function resize() {
      element.style.setProperty('--story-top', header.getBoundingClientRect().height + 'px');
    }
    resize();
    const observer = new ResizeObserver(() => { resize(); ScrollTrigger.refresh(); });
    observer.observe(header);
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: () => 'top ' + header.getBoundingClientRect().height + 'px',
      end: () => '+=' + (element.offsetHeight - screen.offsetHeight),
      onUpdate: self => setScene(Math.min(3, Math.floor(self.progress * 4))),
    });
    return () => { observer.disconnect(); trigger.kill(); };
  }, []);
  useEffect(() => { setInteractive(false); }, [scene]);

  return <div ref={track} className="story-track">
    <div ref={stage} className="story-stage" data-scene={scene}>
      <div className="story-heading"><h3>{project.title}</h3><a href={'/projetos/' + project.slug + '/'}>Estudo de caso ↗</a></div>
      <div className="story-progress" aria-hidden="true">{labels.map((label, i) => <i key={label} className={i <= scene ? 'lit' : ''} />)}</div>
      <div key={scene} className={'story-frame frame-' + scene}>
        {scene === 2 ? <div className="decision-sequence"><p className="home-kicker">A decisão</p><h4>{decisions[study.slug][0]}</h4><ol>{decisions[study.slug].slice(1).map(line => <li key={line}>{line}</li>)}</ol><small>{study.stack}</small></div> : <><div className="story-caption"><p className="home-kicker">{labels[scene]}</p>
          {scene === 0 && <><h4>{study.headline}</h4><p>{study.problem}</p></>}
          {scene === 1 && <><h4>{study.flow[0]}</h4><p>{study.solution}</p><p>{study.flow.join(' → ')}</p></>}
          {scene === 3 && (panel ? <><button aria-pressed={interactive} onClick={() => setInteractive(!interactive)}>{interactive ? 'Voltar à rolagem' : 'Interagir com o painel'}</button> <a href={study.demo} target="_blank" rel="noreferrer">Abrir em outra aba ↗</a></> :
            <div>{study.flow.map(step => <details key={step}><summary>{step}</summary>{journeys[study.slug]?.[step]}</details>)}</div>)}
        </div>
        {scene === 3 && panel ? <iframe title={study.title} src={study.demo} tabIndex={interactive ? 0 : -1} style={{pointerEvents: interactive ? 'auto' : 'none'}} /> :
          <img src={'/showcase/' + capture.file + '.webp'} alt={capture.alt} loading="lazy" width={capture.width} height={capture.height} />}</>}
      </div>
    </div>
  </div>;
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState(filters[0]);
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<string[]>(['Digite help para começar.']);
  const visibleProjects = projects.filter(project => filter === 'Todos' || project.category === filter);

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
          <a href="#lab">Fluxos</a>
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
          <div className="chapter-list">
            {visibleProjects.map(project => <ProjectStory key={project.slug} project={project} />)}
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

        <SolutionFlows />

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
