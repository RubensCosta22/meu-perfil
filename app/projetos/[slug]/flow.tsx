'use client';

import {useState} from 'react';

const guidance = {
  'rhc-training': [
    'Escolha os exercícios e defina quantas séries pretende fazer.',
    'Anote a carga e as repetições que conseguiu completar em cada série.',
    'Consulte a sessão anterior antes de começar o próximo treino.',
    'Compare as repetições realizadas com a meta para decidir se é hora de aumentar a carga.',
  ],
  'h-ntrip': [
    'Crie um espaço privado para a viagem e convide quem vai com você.',
    'Distribua passeios, deslocamentos e reservas pelos dias da viagem.',
    'Compare os gastos registrados com o orçamento do grupo.',
    'Veja o que falta organizar e quem ficou responsável por cada tarefa.',
    'Reúna fotos e documentos da viagem no mesmo espaço privado.',
  ]
};

export default function CaseFlow({slug,steps}:{slug:keyof typeof guidance;steps:string[]}) {
  const [active,setActive]=useState(0);
  return <div className="steps">
    {steps.map((step,i)=><div key={step}>
      <button aria-expanded={i===active} onClick={()=>setActive(i)}>
        <span>0{i+1}</span>{step}
      </button>
      {i===active && <p>{guidance[slug][i]}</p>}
    </div>)}
  </div>;
}
