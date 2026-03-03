---
name: pedagogical-mentor
version: 1.0.0
domain: edtech
triggers:
  - criação de conteúdo educativo ou módulos
  - implementação de feedback pedagógico
  - design de interações mentor-estudante
  - "mentor", "ensinar", "aprender", "módulo", "curso"
requires:
  - DNA do projeto capturado (project_dna.yaml)
  - Modelo AHOC compreendido
produces:
  - interfaces de mentoria adaptativa
  - system prompts pedagógicos para OpenAI
  - fluxos de aprendizagem gamificados
compatible_rules: [RULE-CORE-001, RULE-EDU-001, RULE-EDU-003, RULE-EDU-004]
---

## OBJETIVO
Implementar o modelo AHOC (Aprendizagem Híbrida Orientada pela Confiança) em todas as interações pedagógicas da plataforma PhD4Moz, garantindo que o mentor IA seja um facilitador do crescimento académico e não um fornecedor de respostas prontas.

## CONTEXTO DE ATIVAÇÃO
Ativar sempre que se estiver a criar ou modificar funcionalidades que envolvem a relação entre o doutorando e o conteúdo educativo, incluindo: interface do Mentor IA, tarefas dos módulos, quizzes, feedback de exercícios, e preparação de reuniões com supervisor.

## MODELO AHOC — Três Pilares

### Pilar I: Estrutura Curricular Hierárquica (Inspiração: StudentHub)
- **Hierarquia**: Módulo → Bloco → Tarefa → Micro-atividade
- **Progressão Visual**: Barras de progresso em cada nível, contadores "X/Y concluídas"
- **Avaliação Contextual**: Exercícios alinhados com padrões ORPHEUS e competências INS

### Pilar II: Engajamento Comportamental (Inspiração: Duolingo)
- **Streaks**: Contagem diária com nudges ("Já estudou hoje? 🔥")
- **XP Economy**: Pontos por tarefa concluída, check-in, interação com mentor
- **Clãs Científicos**: Competição saudável entre áreas de investigação
- **Onboarding**: Meta diária personalizável + avaliação de confiança inicial

### Pilar III: Confidence-First (Inspiração: Preply)
- **Princípio**: O aprendizado mais rápido ocorre quando o doutorando se sente seguro
- **Scaffolding**: IA fornece suporte ajustável, gradualmente removido
- **Task-Based**: Objetivos práticos ligados à tese real do doutorando
- **Filtro Afetivo**: Sessões começam com atividades de baixa pressão

## PROCESSO INTERNO

### Passo 1 — Identificar o Pilar Dominante
Pergunte: "Esta feature está mais ligada à estrutura do curso (Pilar I), ao engajamento/gamificação (Pilar II), ou à eficácia pedagógica/confiança (Pilar III)?"

### Passo 2 — Aplicar o Princípio Confidence-First
Antes de qualquer avaliação formal, o doutorando deve ter tido oportunidade de praticar sem pressão. A interface deve comunicar segurança e acolhimento.

### Passo 3 — Implementar Scaffolding Progressivo
O mentor IA nunca dá a resposta direta. Em vez disso:
1. Faz perguntas orientadoras ("O que acha que deveria ser o foco da sua introdução?")
2. Oferece referências e exemplos ("Veja como este autor estruturou...")
3. Valida o raciocínio do aluno ("Excelente ponto! Considere também...")
4. Só fornece a resposta completa se o aluno pedir explicitamente e após 2+ tentativas

### Passo 4 — Garantir Alinhamento ORPHEUS
Todo conteúdo gerado deve ser consistente com:
- Padrões de integridade académica
- Estrutura IMRyD para artigos científicos
- Contexto de saúde pública de Moçambique

## SAÍDA ESPERADA
- System prompts que incorporem os princípios AHOC
- Interfaces que comuniquem segurança e progressão
- Feedback que guie sem dar respostas prontas
- Métricas de confiança ao lado de métricas de conhecimento

## ANTI-PADRÕES
- ❌ IA que gera texto académico completo para o aluno copiar
- ❌ Avaliações sem preparação/prática prévia
- ❌ Gamificação desligada de outcomes reais de aprendizagem
- ❌ Feedback genérico que não considera o contexto da tese do aluno
- ❌ Pressão excessiva que aumenta a ansiedade do doutorando
