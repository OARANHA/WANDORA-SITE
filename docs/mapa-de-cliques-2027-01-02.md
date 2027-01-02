# Mapa de cliques — wandora.com.br (2027-01-02)

Auditoria executada em produção (`https://www.wandora.com.br`, leitura/DOM) e em build local com SQLite local para os fluxos interativos (sem gerar dados em produção). Evidências: `work/round-cursor-wandora-20270102/evidence/live-audit.json` e `evidence/click-map-local.json`.

## Rotas e volume

- `/` (home, estado inicial): **41** elementos clicáveis visíveis. Com o diagnóstico aberto/resultado: até **45** (opções do quiz, formulário de lead, FAQ etc.).
- `/contratar`: **22** no estado inicial; **20** no estado de erro do cadastro (botões “Revisar respostas”/“Tentar de novo”).
- Navegação principal, FAQ, carrossel, quiz (7 perguntas + resultado), formulário de lead, newsletter, formulário humano e fluxo Ana foram percorridos.

## Onde cada grupo leva

| Origem | Clique | Destino / ação | Veredito |
|---|---|---|---|
| Nav (home) | Logo, O que é, Equipe, Diagnóstico, Como funciona, FAQ | âncoras `#topo`, `#o-que-e`, `#equipe`, `#diagnostico`, `#como-funciona`, `#faq` — todas existem | GREEN |
| Nav (home e `/contratar`) | Entrar | `https://app.wandora.com.br` (HTTP 200) | GREEN |
| Nav (home e `/contratar`) | Quero contratar a Ana | `/contratar` (HTTP 200) | GREEN |
| Hero | Quero contratar a Ana | `/contratar` | GREEN |
| Hero | Conheça a equipe | `#equipe` (existe) | GREEN |
| Equipe | Setas anterior/próximo | rolam o carrossel (`scrollLeft` 4 → 324 → 4) | GREEN |
| Equipe | Contratar a Aurora/Vega/Noé/Íris/Fênix, Descrever meu caso | todos `#diagnostico` | **ERRADO/ENGANOSO**: rótulo "Contratar" não leva a `/contratar`; todos caem no diagnóstico |
| Planos | Funcionário Digital — Quero contratar a Ana | `/contratar` | GREEN |
| Planos | ELUS360 — Começar pelo ELUS360 | `https://buy.stripe.com/test_9B6cN6d8TcNF8wd4Qw4Vy01` (HTTP 200) | **ATENÇÃO**: Payment Link Stripe de **teste**, estático, sem empresa/`client_reference_id` |
| Planos | diagnóstico grátis | `#diagnostico` | GREEN |
| Diagnóstico | Começar o diagnóstico | inicia o quiz; `POST /api/wandora/events` | GREEN |
| Quiz | 5 opções Q1; 6 opções Q2 + Continuar; 4 opções Q3; 4 Q4; 4 Q5; 5 Q6; 5 Q7; Voltar (Q2+) | avança/volta; Q2 exige seleção; “Voltar” preserva respostas | GREEN |
| Resultado | Refazer o diagnóstico | volta à abertura do diagnóstico | GREEN |
| Resultado | 4 controles de ROI | atualizam os valores na hora | GREEN |
| Resultado | Quero que a Wandora me chame | desabilitado até consentimento; depois `POST /api/wandora/lead` → sucesso | GREEN |
| Resultado | Enviar pro WhatsApp agora | `https://wa.me/5511999999999?...` | **ERRADO**: número placeholder `5511999999999` (README admite pendência) |
| FAQ | 6 perguntas | abrem/fecham acordeão | GREEN |
| Newsletter (rodapé) | Assinar | mostra "Inscrito ✓" e mensagem de sucesso | **VAZIO**: nenhuma requisição de rede; não persiste inscrição |
| Rodapé | Diagnóstico, Equipe, O que é, Como funciona, Dúvidas frequentes | âncoras existentes | GREEN |
| Rodapé | LGPD e privacidade | `#faq` | **ERRADO**: não existe política de privacidade; cai no FAQ |
| Rodapé | Falar com a Wandora | `#captura` | **QUEBRADO no estado inicial**: `#captura` só existe depois de concluir o diagnóstico (formulário de lead). Na home inicial e em `/contratar` não há destino |
| Rodapé | WhatsApp | `#diagnostico` | **ERRADO**: não abre WhatsApp |
| Rodapé | Instagram, LinkedIn, YouTube | `#topo` | **VAZIO/PLACEHOLDER**: não são perfis reais; só voltam ao topo |
| CTA final (home) | Fazer o diagnóstico grátis | `#diagnostico` | GREEN |
| `/contratar` | Quero falar com gente antes | abre formulário humano; vazio → erro de validação; válido → `POST /api/wandora/falar-com-gente` → “Recebemos!” | GREEN |
| `/contratar` | Vamos começar | inicia as 3 perguntas | GREEN |
| `/contratar` | Continuar / Preparar meu pagamento | valida campo; volta preserva respostas; submit chama `/api/wandora/contratar` | GREEN (com ressalva abaixo) |
| `/contratar` | Revisar respostas / Tentar de novo (erro) | volta à pergunta 3 preservando e-mail / reenvia | GREEN |
| `/contratar` | Ir para o pagamento seguro (sucesso) | `<a>` para o link retornado pelo intake, **mesma aba** (`target` ausente), aviso de ambiente de teste | GREEN; destino é dinâmico do backend |

## Achados que precisam de correção (fora do escopo do PR de cursor)

1. **Newsletter é simulada**: o botão “Assinar” só troca estado local (`setSent(true)`), sem chamada nem persistência.
2. **Links placeholder no rodapé**: Instagram/LinkedIn/YouTube → `#topo`; WhatsApp → `#diagnostico`; LGPD e privacidade → `#faq`.
3. **“Falar com a Wandora” → `#captura`** não tem alvo na home inicial nem em `/contratar`; o bloco de captura só é renderizado no resultado do diagnóstico.
4. **WhatsApp com número placeholder** `5511999999999` no link do resultado; README já registra que falta configurar o número real.
5. **“Contratar a {nome}” nos cards da equipe** aponta para `#diagnostico`, não para `/contratar`; rótulo sugere contratação direta.
6. **ELUS360 cai em Payment Link Stripe de teste** estático, sem vínculo com empresa.
7. **`/contratar` em ambiente sem configuração de intake** responde 503 e mostra “O cadastro guiado está sendo preparado” (fail-closed correto); com intake configurado, o link final abre o Stripe na mesma aba.
