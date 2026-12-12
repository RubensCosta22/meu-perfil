'use client';

import {useEffect, useRef, useState} from 'react';
import './story.css';

const stories = {
  analytics: [
    ['Registro', 'A série começa no app', 'O RHC Training guarda a carga e as repetições no Supabase. A sessão fica no histórico de quem treinou.', 'rhc-training', 'Centro geral de treinos, com volume e frequência por semana'],
    ['Tratamento', 'O que entra na conta?', 'A camada Bronze preserva os registros. Na Silver, o processamento confere as sessões e trata duplicatas antes de somar as cargas.', '', ''],
    ['Cálculo', 'Da carga ao volume', 'Na camada Gold, o volume das séries é somado por exercício. Os dados em Parquet alimentam o relatório.', '', ''],
    ['Power BI', 'O treino evoluiu?', 'No Power BI, compare frequência e volume por período. O relatório mostra a última atualização processada.', 'rhc-analytics', 'Relatório do Power BI com filtros, frequência semanal e volume de treino'],
  ],
  operation: [
    ['Turno', 'O que aconteceu?', 'A equipe registra as descargas por produto e informa o início, o fim e a causa de cada parada.', 'operacional-turno', 'Relatório de turno com registros de descarga e paradas'],
    ['Parada', 'Quanto tempo foi perdido?', 'A diferença entre os horários mostra quanto tempo a operação ficou parada. A causa ajuda a investigar o atraso.', '', ''],
    ['Painel', 'Onde está o gargalo?', 'O painel reúne os lançamentos do turno. Compare os equipamentos e confira quais paradas mais afetaram a produtividade.', 'operacional-dashboard', 'Indicadores de descarga, tempo parado e produtividade por equipamento'],
  ],
};

function Example({operation, step}:{operation:boolean;step:number}) {
  const lines = operation
    ? [['Início','14h10'], ['Retorno','14h35'], ['Tempo parado','25 min']]
    : step===1 ? [['Série 01','35 kg × 10'], ['Série 02','35 kg × 10'], ['Série 03','35 kg × 10']]
    : [['Volume por série','350 kg'], ['Séries válidas','3'], ['Volume total','1.050 kg']];
  return <div className="sample-data">
    <p>{operation ? 'Turno · Manutenção' : 'Supino · Sessão 01'} / Exemplo</p>
    {lines.map(([key,value])=><div key={key}>{key}<strong>{value}</strong></div>)}
  </div>;
}

export function Story({kind}:{kind:keyof typeof stories}) {
  const frames = stories[kind];
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [label,title,description,file,alt] = frames[index];

  useEffect(()=>{
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setPlaying(!preference.matches);
    sync();
    preference.addEventListener('change',sync);
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.intersectionRatio>=0.35),{threshold:[0,.35]});
    observer.observe(root.current!);
    return ()=>{observer.disconnect();preference.removeEventListener('change',sync)};
  },[]);
  useEffect(()=>{
    if(!playing || !visible) return;
    const timer=window.setTimeout(()=>setIndex(i=>(i+1)%frames.length),4200);
    return ()=>window.clearTimeout(timer);
  },[index,playing,visible,frames.length]);

  return <div className="walk" ref={root} role="group" aria-label={kind==='analytics'?'Do treino ao Power BI':'Do turno ao painel'}>
    <div className="walk-controls">
      {frames.map(([name],i)=><button key={name} aria-pressed={i===index} onClick={()=>{setPlaying(false);setIndex(i)}}>{name}</button>)}
      <button className="walk-pause" onClick={()=>setPlaying(!playing)}>{playing?'Pausar':'Reproduzir'}</button>
    </div>
    <div className="walk-stage" aria-live={playing?'off':'polite'}>
      <div className="walk-copy" key={label}>
        <span>0{index+1} / 0{frames.length}</span>
        <h3>{title}</h3><p>{description}</p>
      </div>
      <div className="walk-screen" key={index}>
        {file ? <img loading="lazy" src={'/showcase/'+file+'.webp'} alt={alt}/> : <Example operation={kind==='operation'} step={index}/>}
      </div>
    </div>
  </div>;
}

export function Inspection(){
  const [done,setDone]=useState(false);
  return <div className="inspection-demo">
    <p>Inspecto · Simulação</p>
    <h3>Corredor de acesso</h3>
    <p>{done?'A equipe removeu o obstáculo. A passagem está livre.':'Uma caixa bloqueia a passagem. A equipe recebeu a pendência.'}</p>
    <strong aria-live="polite">{done?'3 de 3 critérios atendidos':'2 de 3 critérios atendidos'}</strong>
    <button onClick={()=>setDone(!done)}>{done?'Reiniciar exemplo':'Registrar correção'}</button>
  </div>;
}
