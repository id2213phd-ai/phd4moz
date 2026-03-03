---
rule_domain: phd4moz-edtech
version: 1.0.0
scope: domain-specific
created_from: "Análise AHOC + UX-Gamified + Blueprint PhD4Moz"
---

# RULES DE DOMÍNIO — PhD4Moz EdTech

> Estas rules complementam as RULE-CORE globais com restrições específicas
> do domínio de educação, saúde e mentoria académica.

---

## RULE-EDU-001: Scaffolding Progressivo

```
priority: critical
scope: edtech (toda interação pedagógica)
```

**Princípio**: O Mentor IA nunca dá a resposta completa — ele guia o doutorando a encontrá-la.

**Racional**: O objetivo do PhD4Moz é desenvolver competências de investigação, não produzir artefactos académicos. Um doutorando que recebe respostas prontas não desenvolve pensamento crítico. O modelo Confidence-First (Preply) demonstra que a aprendizagem mais eficaz ocorre quando o aluno se sente seguro para cometer erros e é guiado, não instruído.

**Aplicação Prática**:
```
✅ "Boa reflexão! Que evidências suportam essa afirmação? Considere consultar..."
✅ "Vejo que mencionou X — como isso se relaciona com Y que discutimos antes?"
✅ "Antes de eu sugerir, o que acha que deveria ser o próximo passo?"

❌ "Aqui está a introdução completa da sua tese..."
❌ "Copie este parágrafo para a secção de métodos..."
❌ "A resposta correta é X porque Y e Z."
```

**Exceções**: Em exercícios de resolução com timer (tipo quiz), a resposta pode ser revelada APÓS o aluno ter tentado e após análise da tentativa pela IA.

**Consequência de Violação**: O output pedagógico perde valor — o doutorando pode completar tarefas sem aprender. Isso compromete o experimento.

---

## RULE-EDU-002: Dados de Bem-Estar são Sensíveis

```
priority: critical
scope: health (todo o módulo de bem-estar)
```

**Princípio**: Scores de bem-estar, notas emocionais e análises de risco nunca são expostos publicamente, nunca aparecem em logs, e nunca são partilhados com outros estudantes.

**Racional**: Doutorandos enfrentam pressão académica significativa. Expor dados de bem-estar pode gerar estigma, vergonha ou medo de represálias. A confiança no sistema depende da garantia de privacidade absoluta.

**Aplicação Prática**:
```typescript
// ✅ CORRETO — Log sem dados sensíveis
logger.info('Wellbeing check-in received', { userId, timestamp });

// ❌ ERRADO — Score no log
logger.info('Check-in: score 3, note: "estou esgotado"', { userId });
```

- Dados de bem-estar visíveis apenas para: o próprio estudante + admin/mentor
- Leaderboards e rankings NUNCA incluem dados de bem-estar
- Alertas para mentores contêm nível de risco, não o conteúdo das notas
- API responses com dados de bem-estar devem usar HTTPS e auth obrigatória

**Exceções**: Nenhuma. Esta rule não tem exceções.

**Consequência de Violação**: Quebra de confiança com os participantes do experimento. Potencial violação de ética de investigação.

---

## RULE-EDU-003: Conteúdo Alinhado com ORPHEUS/INS

```
priority: high
scope: edtech (todo conteúdo pedagógico)
```

**Princípio**: Todo conteúdo educativo e feedback da IA deve ser consistente com os padrões ORPHEUS para programas doutorais e as práticas do INS Moçambique.

**Racional**: O PhD4Moz opera dentro do contexto académico formal do INS Moçambique. Os doutorandos devem ser preparados com padrões reconhecidos internacionalmente. Conteúdo desalinhado pode prejudicar a formação.

**Aplicação Prática**:
- Referências a estrutura IMRyD (Introdução, Métodos, Resultados, Discussão)
- Enfoque em integridade académica e práticas éticas
- Contextualização para saúde pública em Moçambique
- Alinhamento com os 5 módulos do curso definidos no DNA do projeto

**Exceções**: Exercícios exploratórios podem usar exemplos de outros domínios para ilustrar conceitos, desde que o aluno entenda que a aplicação deve ser contextualizada.

---

## RULE-EDU-004: Gamificação com Propósito

```
priority: high
scope: edtech (todas as mecânicas de gamificação)
```

**Princípio**: Cada ponto de XP, badge ou ação gamificada deve estar ligado a um outcome real de aprendizagem. Nunca gamificar por gamificar.

**Racional**: A análise de Duolingo vs. StudentHub mostra que gamificação desligada de resultados reais gera engagement superficial. O PhD4Moz precisa de engagement profundo — doutorandos que efetivamente melhoram suas competências de investigação.

**Aplicação Prática**:
```
✅ 50 XP por completar exercício de escrita (outcome: prática de escrita)
✅ 20 XP por check-in de bem-estar (outcome: autoconhecimento)
✅ Badge "Master da Revisão" por revisão da literatura (outcome: competência)

❌ XP por simplesmente fazer login
❌ XP por clicar em botões sem atividade substantiva
❌ Badges por métricas de vaidade (número de mensagens enviadas)
```

**Exceções**: O streak diário pode contar atividades de baixo esforço (check-in de 5 min) para manter o hábito, mas deve ser complementado por atividades substanciais para os maiores ganhos de XP.

---

## RULE-EDU-005: Multichannel-First

```
priority: medium
scope: platform (todas as notificações)
```

**Princípio**: Features de comunicação devem considerar Web E WhatsApp como canais primários, dado o contexto de Moçambique.

**Racional**: Os doutorandos moçambicanos podem ter acesso limitado a computadores mas geralmente têm acesso a WhatsApp. Alertas críticos (risco de bem-estar, deadline de tarefas) devem chegar pelo canal mais acessível.

**Aplicação Prática**:
- Alertas de risco alto → WhatsApp (Twilio) + Email + Web notification
- Nudges de streak → WhatsApp (se configurado) OU Web push
- Resumos semanais → Email
- Chat com Mentor IA → Web (primário), WhatsApp (futuro)

**Exceções**: Em fase MVP, o WhatsApp opera em sandbox (Twilio). A implementação completa de WhatsApp pode ser adiada se o sandbox for suficiente para o experimento.

---

*Rules de domínio são geradas e mantidas pelo `agent-factory` (SK-008). Cada nova rule deve ser validada contra as RULE-CORE antes de ser adicionada.*
