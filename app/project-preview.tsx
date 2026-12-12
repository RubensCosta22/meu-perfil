'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { cases } from './cases';

type Capture = { file: string; label: string; alt: string; width: number; height: number };
type Project = {
  slug: string;
  title: string;
  category: string;
  stack: string;
  description: string;
  captures: Capture[];
};

const showcases = {
  'performance-operacional': {
    category: 'Dashboards',
    description: 'Registros de turno, descargas e paradas reunidos em um painel para acompanhar a operação.',
    captures: [
      { file: 'operacional-dashboard', label: 'Painel com dados de demonstração', alt: 'Dashboard operacional com produtividade por equipamento, tendência diária, descargas e tempos parados.', width: 1400, height: 839 },
      { file: 'operacional-turno', label: 'Registro de turno', alt: 'Relatório de descarga com seleção de turnos, formulário de paradas e lançamento de descarga por produto.', width: 1400, height: 741 },
    ],
  },
  'rhc-training': {
    category: 'Aplicações',
    description: 'Aplicativo para registrar séries e cargas e acompanhar a evolução a cada treino.',
    captures: [
      { file: 'rhc-training', label: 'Tela de acesso do aplicativo', alt: 'Tela de acesso do RHC Training em um celular, com opções de entrada por Google ou e-mail.', width: 440, height: 800 },
    ],
  },
  'rhc-analytics': {
    category: 'Engenharia de dados',
    description: 'Dos registros do aplicativo a um modelo analítico com frequência, volume e progressão no Power BI.',
    captures: [
      { file: 'rhc-analytics', label: 'Visão geral do relatório em Power BI', alt: 'Relatório de treinos no Power BI com filtros e gráficos de frequência, evolução de volume e exercícios.', width: 1440, height: 808 },
    ],
  },
  'h-ntrip': {
    category: 'Aplicações',
    description: 'Roteiro, orçamento, documentos e tarefas em um espaço de viagem compartilhado.',
    captures: [
      { file: 'h-ntrip', label: 'Tela de acesso por convite', alt: 'Página de acesso privado do H-NTrip com formulário e imagem de uma estrada litorânea.', width: 1250, height: 800 },
    ],
  },
  'inspecto': {
    category: 'Aplicações',
    description: 'Critérios, evidências e acompanhamento de não conformidades para inspeções digitais.',
    captures: [
      { file: 'inspecto', label: 'Tela de acesso do Inspecto', alt: 'Página de entrada do Inspecto com campos para e-mail e senha.', width: 600, height: 600 },
    ],
  },
} satisfies Record<string, Omit<Project, 'slug' | 'title' | 'stack'>>;

const capturesBySlug: Record<string, Omit<Project, 'slug' | 'title' | 'stack'> | undefined> = showcases;
export const projects: Project[] = cases.flatMap(({ slug, title, stack }) => {
  const showcase = capturesBySlug[slug];
  return showcase ? [{ slug, title, stack, ...showcase }] : [];
});

export default function ProjectPreview({ project }: { project: Project }) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const titleId = useId();
  const capture = project.captures[selected];
  const source = `/showcase/${capture.file}.webp`;

  return (
    <article className="work-feature" data-project={project.slug} aria-labelledby={titleId}>
      <div className="work-copy">
        <div>
          <p className="home-kicker">{project.category}</p>
          <h3 id={titleId}>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <div className="work-links">
          <p className="work-stack">{project.stack}</p>
          <Link href={`/projetos/${project.slug}/`} prefetch={false} aria-label={`Estudo de caso: ${project.title}`}>
            Estudo de caso <span aria-hidden="true">↗</span>
          </Link>
          {project.slug === 'performance-operacional' && (
            <a className="work-flow-link" href="#fluxo-operacional">Fluxo e demo <span aria-hidden="true">↓</span></a>
          )}
          {project.slug === 'rhc-analytics' && (
            <a className="work-flow-link" href="#fluxo-treino">Do app ao Power BI <span aria-hidden="true">↓</span></a>
          )}
        </div>
      </div>
      <figure className="work-figure">
        <button type="button" className="capture-button" onClick={() => dialog.current?.showModal()}
          aria-label={`Ampliar captura: ${project.title} — ${capture.label}`}>
          {/* Pre-compressed local screenshots have intrinsic dimensions and work with the static export. */}
          <img src={source} width={capture.width} height={capture.height} loading="lazy" decoding="async" alt={capture.alt} />
          <span className="capture-zoom" aria-hidden="true">⤢</span>
        </button>
        <figcaption>
          <span aria-live="polite">{capture.label}</span>
          {project.captures.length > 1 && (
            <div className="capture-controls" role="group" aria-label="Selecionar captura">
              {project.captures.map(({ file }, index) => (
                <button key={file} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  {index === 0 ? 'Painel' : 'Registro'}
                </button>
              ))}
            </div>
          )}
        </figcaption>
      </figure>
      <dialog ref={dialog} className="capture-dialog" aria-labelledby={dialogTitle}>
        <div className="dialog-header">
          <h4 id={dialogTitle}>{project.title} <span>· {capture.label}</span></h4>
          <form method="dialog"><button type="submit">Fechar <span aria-hidden="true">×</span></button></form>
        </div>
        <div className="dialog-image" role="region" aria-label="Captura ampliada" tabIndex={0}>
          <img src={source} width={capture.width} height={capture.height} loading="lazy" decoding="async" alt={capture.alt} />
        </div>
      </dialog>
    </article>
  );
}
