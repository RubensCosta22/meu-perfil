import {notFound} from 'next/navigation';
import {cases} from '../../cases';
import {Arrow, Contacts} from '../../contacts';
import {Story, Inspection} from '../../story';
import CaseFlow from './flow';
import OperationalDemo from './operational-demo';
import AnalyticsDemo from './analytics-demo';
import '../../home.css';
import './study.css';

const art:Record<string,{title:string; cover:string; question:string; intro:string}> = {
  'performance-operacional': {
    title:'Performance operacional', cover:'graos',
    question:'Onde o turno perdeu tempo?',
    intro:'O painel reúne descargas e paradas assim que a equipe registra cada ocorrência. Quem acompanha o turno pode investigar um atraso antes do fechamento.'
  },
  'rhc-training': {
    title:'RHC Training', cover:'treino',
    question:'Qual carga usar na próxima série?',
    intro:'O histórico mostra a carga e as repetições da última sessão. A sugestão para o próximo treino leva em conta o que a pessoa conseguiu fazer.'
  },
  'rhc-analytics': {
    title:'RHC Training Analytics', cover:'treino',
    question:'O volume de treino aumentou?',
    intro:'Para responder, é preciso distinguir exercícios, séries e sessões. O relatório reúne os registros do aplicativo e permite comparar o volume por exercício ao longo do tempo.'
  },
  'h-ntrip': {
    title:'H-NTrip', cover:'scene1',
    question:'Onde está a reserva?',
    intro:'O grupo pode consultar o roteiro, conferir os gastos e encontrar documentos da viagem em um espaço privado compartilhado.'
  },
  inspecto: {
    title:'Inspecto', cover:'scene2',
    question:'O que ainda precisa de correção?',
    intro:'A equipe usa os mesmos critérios em cada vistoria. As respostas, a pontuação e as evidências ficam reunidas para acompanhar as pendências.'
  }
};

type Props = {params:Promise<{slug:string}>};
export function generateStaticParams(){return cases.map(({slug})=>({slug}))}
export const dynamicParams=false;
export async function generateMetadata({params}:Props){
  const {slug}=await params;
  return {title:art[slug]?.title+' | Rubens Costa',description:art[slug]?.intro};
}

export default async function Page({params}:Props){
  const {slug}=await params;
  const index=cases.findIndex(c=>c.slug===slug);
  if(index<0) notFound();
  const project=cases[index], next=cases[(index+1)%cases.length];
  const {title,cover,question,intro}=art[slug];
  const analytics=slug==='rhc-analytics', operation=slug==='performance-operacional';

  return <div className={'folio study '+slug}>
    <a className="jump" href="#fluxo">Pular para a demonstração</a>
    <main>
      <section className="cover">
        <img className="backdrop" src={'/cinema/'+cover+'.webp'} alt="" fetchPriority="high"/>
        {analytics && <svg className="curve" viewBox="0 0 500 200" aria-hidden="true">
          <path d="M10 184 L98 132 175 150 267 80 350 102 486 12" pathLength="1"/>
          {[[10,184],[98,132],[175,150],[267,80],[350,102],[486,12]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6"/>)}
        </svg>}
        <nav aria-label="Principal">
          <a className="signature" href="/" aria-label="Rubens Costa, início">RC<span>.</span></a>
          <a href="/#projetos">Projetos</a><a href="#fluxo">Ver na prática</a><a href="#contato">Contato</a>
        </nav>
        <div><p>Estudo de caso &nbsp; / &nbsp; 0{index+1}</p><h1>{title}</h1></div>
      </section>
      <section className="brief">
        <div><h2>{question}</h2><p>{project.problem}</p></div>
        <p>{intro}</p>
      </section>
      <section id="fluxo">
        {(analytics || operation) && <Story kind={analytics?'analytics':'operation'}/>}
        {operation && <OperationalDemo/>}
        {analytics && <AnalyticsDemo/>}
        {(slug==='rhc-training'||slug==='h-ntrip') && <div className="product">
          <img src={'/showcase/'+slug+'.webp'} alt={slug==='h-ntrip'?'Viagens e orçamentos no H-NTrip':'Resumo de treinos e indicadores do RHC Training'}/>
          <CaseFlow slug={slug} steps={project.flow}/>
        </div>}
        {slug==='inspecto' && <div className="inspection-example">
          <h2>Da vistoria à correção</h2><Inspection/>
        </div>}
        {project.demo && <a className="external" href={project.demo} target="_blank" rel="noreferrer">
          {analytics?'Explorar no Power BI':operation?'Abrir o dashboard':'Acessar H-NTrip'} <Arrow/>
        </a>}
      </section>
      <section className="findings">
        <h2>Por dentro do projeto</h2>
        <div><h3>Decisão técnica</h3><p>{project.decision}</p>
          <h3>Resultado</h3><p>{project.result}</p>
          <details><summary>Desenvolvimento e tecnologias</summary>
            <ol>{project.process.map(step=><li key={step}>{step}</li>)}</ol>
            <p>{project.stack}</p><p>{project.application}</p>
          </details>
        </div>
      </section>
      <a className="next-study" href={'/projetos/'+next.slug+'/'}>
        <img className="backdrop" loading="lazy" src={'/cinema/'+art[next.slug].cover+'.webp'} alt=""/>
        <div>Próximo projeto<h2>{art[next.slug].title}</h2></div><Arrow/>
      </a>
    </main>
    <Contacts/>
  </div>;
}
