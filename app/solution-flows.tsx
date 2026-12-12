'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { operationalDemoUrl, trainingReportUrl } from './cases';
import './solution-flows.css';

const operationSteps = [
  {
    label: 'Registrar',
    title: 'Lançar o que aconteceu no turno',
    detail: 'O operador informa as descargas por produto e os horários e motivos das paradas no relatório de turno.',
    image: '/showcase/operacional-turno.webp',
    alt: 'Relatório original de descarga com seleção de turno, paradas e quantidade por produto.',
    width: 1400,
    height: 741,
  },
  {
    label: 'Consolidar',
    title: 'Reaproveitar o histórico em Excel',
    detail: 'O backend em Flask lê os lançamentos e calcula produtividade e tempo parado no recorte escolhido. Manter o Excel como armazenamento inicial permitiu aproveitar o histórico existente.',
    image: '/showcase/operacional-dashboard.webp',
    alt: 'Painel original com indicadores de produtividade, descargas e paradas calculados a partir dos registros.',
    width: 1400,
    height: 839,
  },
  {
    label: 'Investigar',
    title: 'Localizar onde a operação perdeu tempo',
    detail: 'Selecione Tudo para carregar o histórico da demo. Depois filtre uma moega e compare as causas de parada em Ferrovia e Terminal.',
    image: '/showcase/operacional-dashboard.webp',
    alt: 'Dashboard original de demonstração com filtros de período, equipamento e causas das paradas.',
    width: 1400,
    height: 839,
  },
];

const trainingSteps = ['Registrar série', 'Validar sessão', 'Analisar volume'];
const exercises = ['Agachamento', 'Supino', 'Remada'];
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

type Series = { sessionId: number; exercise: string; load: number; reps: number };
const initialSeries: Series[] = [
  { sessionId: 1, exercise: 'Agachamento', load: 40, reps: 10 },
  { sessionId: 99, exercise: 'Supino', load: 30, reps: 10 },
];

function StepButtons({ label, steps, selected, onSelect }: {
  label: string;
  steps: string[];
  selected: number;
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="flow-steps" aria-label={label}>
      {steps.map((step, index) => (
        <li key={step}>
          <button type="button" aria-pressed={selected === index} onClick={() => onSelect(index)}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span> {step}
          </button>
        </li>
      ))}
    </ol>
  );
}

function OperationalFlow() {
  const [selected, setSelected] = useState(0);
  const [live, setLive] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const step = operationSteps[selected];

  useEffect(() => {
    if (live) panel.current?.focus();
  }, [live]);

  function selectStep(next: number) {
    setSelected(next);
    if (next !== 2) setLive(false);
  }

  function openLiveDemo() {
    setSelected(2);
    setLive(true);
    panel.current?.focus();
  }

  return (
    <article className="solution-flow" id="fluxo-operacional" aria-labelledby="operation-flow-title" data-reveal>
      <div className="flow-story">
        <p className="home-kicker">Performance operacional</p>
        <h3 id="operation-flow-title">Onde o turno perdeu tempo?</h3>
        <p>Os lançamentos precisavam ser consolidados antes que alguém pudesse comparar descargas e localizar os gargalos. O sistema liga o relatório de turno ao painel de produtividade.</p>
        <div className="flow-actions">
          <button ref={openButton} type="button" className="flow-action" onClick={openLiveDemo} aria-controls="operation-preview" aria-expanded={live}>Testar o dashboard aqui <span aria-hidden="true">↓</span></button>
          <a href={operationalDemoUrl} target="_blank" rel="noreferrer">Abrir demo em outra aba <span aria-hidden="true">↗</span></a>
          <Link href="/projetos/performance-operacional/" prefetch={false}>Case de performance operacional <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="flow-workbench">
        <StepButtons label="Etapas da operação" steps={operationSteps.map(item => item.label)} selected={selected} onSelect={selectStep} />
        <div className="flow-step-copy" aria-live="polite">
          <h4>{step.title}</h4>
          <p>{step.detail}</p>
        </div>
        <div id="operation-preview">
          {live ? (
            <div className="flow-live" ref={panel} tabIndex={-1} role="region" aria-label="Painel público">
              <div className="flow-live-header">
                <p>Dados de demonstração · comece por Tudo</p>
                <div>
                  <a href={operationalDemoUrl} target="_blank" rel="noreferrer" aria-label="Abrir painel em outra aba">Abrir <span aria-hidden="true">↗</span></a>
                  <button type="button" onClick={() => { setLive(false); openButton.current?.focus(); }}>Fechar painel</button>
                </div>
              </div>
              <iframe title="Dashboard público de performance operacional" src={operationalDemoUrl} sandbox="allow-scripts allow-same-origin" referrerPolicy="no-referrer" />
            </div>
          ) : (
            <figure className="flow-original">
              <img src={step.image} alt={step.alt} width={step.width} height={step.height} loading="lazy" decoding="async" />
              <figcaption>{selected === 0 ? 'Registro de turno' : 'Dashboard com dados de demonstração'} · interface original</figcaption>
            </figure>
          )}
        </div>
      </div>
    </article>
  );
}

function TrainingFlow() {
  const [selected, setSelected] = useState(0);
  const [series, setSeries] = useState(initialSeries);
  const [feedback, setFeedback] = useState('');
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const focusResult = useRef(false);
  const validated = series.filter(entry => entry.sessionId === 1);
  const rejected = series.length - validated.length;
  const volume = validated.reduce((total, entry) => total + entry.load * entry.reps, 0);

  useEffect(() => {
    if (!focusResult.current) return;
    focusResult.current = false;
    resultHeading.current?.focus();
  }, [selected]);

  function showResult(step: number) {
    focusResult.current = true;
    setSelected(step);
  }

  function recordSeries(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const exercise = String(data.get('exercise'));
    const load = Number(data.get('load'));
    const reps = Number(data.get('reps'));
    setSeries(previous => [...previous, { sessionId: 1, exercise, load, reps }]);
    setFeedback(`Série registrada: ${exercise}, ${number.format(load)} kg, ${reps} repetições.`);
    showResult(1);
  }

  return (
    <article className="solution-flow training-flow" id="fluxo-treino" aria-labelledby="training-flow-title" data-reveal>
      <div className="flow-story">
        <p className="home-kicker">RHC Training + Analytics</p>
        <h3 id="training-flow-title">O que o histórico do app revela?</h3>
        <p>O app registra séries, cargas e repetições durante o treino. Para acompanhar frequência, volume e progressão entre sessões, os registros passam do Supabase ao pipeline analítico e chegam ao Power BI.</p>
        <div className="flow-actions">
          <a href={trainingReportUrl} target="_blank" rel="noreferrer">Abrir relatório real no Power BI <span aria-hidden="true">↗</span></a>
          <a href="https://rhc-training.onrender.com/" target="_blank" rel="noreferrer">Acessar o app (login) <span aria-hidden="true">↗</span></a>
          <Link href="/projetos/rhc-training/" prefetch={false}>Case do aplicativo <span aria-hidden="true">↗</span></Link>
          <Link href="/projetos/rhc-analytics/" prefetch={false}>Case da análise <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="flow-workbench">
        <div className="training-caption">
          <p className="home-kicker">Amostra interativa · dados fictícios</p>
          <p>O relatório público usa um snapshot processado do projeto.</p>
        </div>
        <StepButtons label="Etapas do treino aos indicadores" steps={trainingSteps} selected={selected} onSelect={setSelected} />
        <p role="status" className="home-sr">{feedback}</p>
        {selected === 0 && (
          <div className="training-stage">
            <h4>Registre uma série no treino de exemplo</h4>
            <p>A sessão de treino identifica a série e vincula exercício, carga e repetições à origem.</p>
            <form className="training-form" onSubmit={recordSeries}>
              <label>Exercício
                <select name="exercise" defaultValue="Supino">{exercises.map(exercise => <option key={exercise}>{exercise}</option>)}</select>
              </label>
              <label>Carga (kg)<input type="number" name="load" defaultValue={30} min={0} max={500} step={0.5} required /></label>
              <label>Repetições<input type="number" name="reps" defaultValue={10} min={1} max={100} required /></label>
              <button type="submit" className="flow-action">Adicionar série <span aria-hidden="true">→</span></button>
            </form>
          </div>
        )}
        {selected === 1 && (
          <div className="training-stage">
            <h4 ref={resultHeading} tabIndex={-1}>Silver · conferir o vínculo com a sessão</h4>
            <p>Bronze guarda a extração. Silver verifica as chaves antes da modelagem. O exemplo inclui uma série de uma sessão inexistente.</p>
            {feedback && <p className="training-feedback">{feedback}</p>}
            <dl className="flow-counts">
              <div><dt>Séries extraídas</dt><dd>{series.length}</dd></div>
              <div><dt>Com sessão válida</dt><dd>{validated.length}</dd></div>
              <div><dt>Sem sessão vinculada</dt><dd>{rejected}</dd></div>
            </dl>
            <button type="button" className="flow-action" onClick={() => showResult(2)}>Ver resultado <span aria-hidden="true">→</span></button>
          </div>
        )}
        {selected === 2 && (
          <div className="training-stage">
            <h4 ref={resultHeading} tabIndex={-1}>Gold · volume por exercício</h4>
            <p>O modelo soma carga × repetições das séries válidas e mantém o catálogo inteiro, inclusive os exercícios com zero séries. Os dados Gold são publicados em Parquet para o Power BI.</p>
            <p className="training-volume"><strong>{number.format(volume)} kg</strong> de volume válido na amostra</p>
            <table className="training-table">
              <thead><tr><th scope="col">Exercício</th><th scope="col">Séries</th><th scope="col">Volume (kg)</th></tr></thead>
              <tbody>{exercises.map(exercise => {
                const entries = validated.filter(entry => entry.exercise === exercise);
                const amount = entries.reduce((total, entry) => total + entry.load * entry.reps, 0);
                return <tr key={exercise}><th scope="row">{exercise}</th><td>{entries.length}</td><td>{number.format(amount)}</td></tr>;
              })}</tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
}

export default function SolutionFlows() {
  return (
    <section className="home-solutions" id="lab" aria-labelledby="solutions-title">
      <div className="solutions-intro">
        <p className="home-kicker">Projetos em uso</p>
        <h2 id="solutions-title">Do registro<br />à <em>resposta.</em></h2>
      </div>
      <OperationalFlow />
      <TrainingFlow />
    </section>
  );
}
