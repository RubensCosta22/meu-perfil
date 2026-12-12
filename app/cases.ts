export const operationalDemoUrl = 'https://dashboard-de-performance-operacional.onrender.com';
export const trainingReportUrl = 'https://app.powerbi.com/view?r=eyJrIjoiNzcwYTIzZTktNzY5Ni00ZTM1LWFkNTEtZWRkODRmYWM0MzczIiwidCI6IjUzM2FlNjZjLTI1NjktNGNjNS04YTZkLThiMDdhOWFlNzBlMyJ9';

export const cases = [
  {
    "slug": "performance-operacional",
    "title": "Operational Performance Analytics",
    "headline": "Decisões operacionais sem esperar pelo fechamento",
    "problem": "Consolidar resultados diários e mensais consumia tempo e dificultava identificar desvios durante a operação.",
    "solution": "Centralizar registros de turno, descargas e paradas em um painel atualizado a partir dos lançamentos.",
    "flow": [
      "Registro de turno",
      "Validação e consolidação",
      "Indicadores",
      "Decisão operacional"
    ],
    "decision": "Manter Excel como armazenamento inicial permitiu aproveitar o histórico existente; a arquitetura prevê migração futura para banco de dados.",
    "process": [
      "Registrar ocorrências",
      "consolidar automaticamente",
      "comparar equipamentos e produtos",
      "analisar impactos."
    ],
    "result": "Segundo a documentação do projeto, atualização diária de 3 horas para tempo real e mensal de 24 horas para tempo real. Dados públicos fictícios.",
    "application": "Logística, produção e operações que precisam acompanhar produtividade e gargalos.",
    "stack": "Python · Flask · OpenPyXL",
    "demo": operationalDemoUrl
  },
  {
    "slug": "rhc-training",
    "title": "RHC Training",
    "headline": "Acompanhar evolução sem perder o histórico",
    "problem": "Registros de treinos, cargas e repetições precisam permanecer acessíveis e organizados entre sessões e dispositivos.",
    "solution": "Aplicativo mobile-first com histórico, sugestões de progressão, sincronização e fotos privadas.",
    "flow": [
      "Planejar treino",
      "Registrar séries",
      "Salvar histórico",
      "Acompanhar evolução"
    ],
    "decision": "Usar autenticação e regras de acesso por usuário; considerar repetições efetivamente realizadas antes de sugerir aumento de carga.",
    "process": [
      "Estruturar sessões e exercícios",
      "implementar registro e histórico",
      "adicionar progressão",
      "proteger dados e permitir uso offline."
    ],
    "result": "Funcionalidades documentadas; não há métricas de ganho de produtividade verificadas.",
    "application": "Academias, acompanhamento individual e aplicações de registro recorrente.",
    "stack": "React · PostgreSQL · PWA",
    "demo": ""
  },
  {
    "slug": "rhc-analytics",
    "title": "RHC Training Analytics",
    "headline": "Transformar registros em indicadores confiáveis",
    "problem": "Dados de uma aplicação operacional não chegam necessariamente prontos para análise.",
    "solution": "Pipeline que organiza registros reais de treino em um modelo analítico para acompanhar frequência, volume e evolução.",
    "flow": [
      "Aplicativo",
      "Supabase",
      "Bronze",
      "Silver",
      "Gold",
      "Parquet",
      "Power BI"
    ],
    "decision": "Preservar exercícios nunca executados no catálogo e distinguir sessões, execuções e séries evita perda de referência e contagens ambíguas.",
    "process": [
      "Extrair dados",
      "validar chaves e registros órfãos",
      "modelar fatos e dimensões",
      "publicar indicadores."
    ],
    "result": "Relatório com visão geral e progressão por exercício. Atualização por snapshot, ainda com etapas manuais.",
    "application": "Negócios com sistemas que geram dados mas precisam de indicadores confiáveis e rastreáveis.",
    "stack": "Python · Pandas · Parquet · Power BI",
    "demo": trainingReportUrl
  },
  {
    "slug": "h-ntrip",
    "title": "H-NTrip",
    "headline": "Organizar uma viagem em um só lugar",
    "problem": "Roteiros, gastos, documentos e tarefas compartilhadas podem ficar dispersos.",
    "solution": "Workspace privado que reúne planejamento, orçamento, checklists e memórias.",
    "flow": [
      "Criar viagem",
      "Planejar roteiro",
      "Controlar gastos",
      "Compartilhar tarefas",
      "Organizar memórias"
    ],
    "decision": "Isolar dados por workspace e manter documentos e fotos em armazenamento privado; definir permissões por papel.",
    "process": [
      "Estruturar viagens e participantes",
      "integrar roteiro e orçamento",
      "adicionar documentos, histórico e exportação."
    ],
    "result": "Versão 1.0.0 documentada; sem métricas de economia de tempo verificadas.",
    "application": "Projetos colaborativos, eventos e equipes que precisam centralizar planejamento e documentos.",
    "stack": "Next.js · TypeScript · Supabase",
    "demo": "https://h-ntrip.rubens19962.workers.dev/"
  },
  {
    "slug": "inspecto",
    "title": "Inspecto",
    "headline": "Padronizar inspeções e acompanhar não conformidades",
    "problem": "Inspeções precisam de critérios consistentes, histórico e separação de dados entre organizações.",
    "solution": "Arquitetura de auditorias com questionários, pontuação, evidências e análise assíncrona assistida por IA.",
    "flow": [
      "Definir critérios",
      "Registrar inspeção",
      "Calcular pontuação",
      "Analisar evidências",
      "Acompanhar resultados"
    ],
    "decision": "Separar processamento de IA em fila para evitar bloquear a interface; aplicar permissões e isolamento por organização.",
    "process": [
      "Refatorar backend",
      "estruturar banco",
      "separar IA",
      "implementar permissões e auditorias."
    ],
    "result": "Arquitetura e implementação descritas no repositório; implantação e resultados de negócio não verificados.",
    "application": "Qualidade, segurança, auditorias internas e programas 5S.",
    "stack": "TypeScript · Express · PostgreSQL · Redis",
    "demo": ""
  }
];
