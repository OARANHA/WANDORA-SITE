# WANDORA-SITE

Site público da Wandora, separado do produto autenticado em `app.wandora.com.br`.

A base atual é uma aplicação Next.js com diagnóstico interativo, cálculo de ROI, captura de lead com consentimento, estatísticas agregadas e geração opcional de plano/enriquecimento por IA com fallback determinístico.

## Stack

- Next.js 16 / React 19 / TypeScript
- Tailwind CSS
- Prisma + SQLite para o estado próprio do site
- Docker / Compose compatível com Portainer
- Traefik da infraestrutura Wandora como ingress

## Desenvolvimento local

```bash
cp .env.example .env
bun install
bun run db:push
bun run dev
```

Verificações:

```bash
bun run typecheck
bun run lint
bun run build
```

## Deploy na VPS Wandora

O `compose.yaml` foi preparado para deploy por repositório Git no Portainer. Ele:

- não publica porta no host;
- entra apenas na rede externa `wandora-edge` já usada pela infraestrutura Wandora;
- mantém o SQLite em volume persistente `wandora-site-data`;
- executa como usuário não-root e com filesystem somente leitura fora do volume de dados;
- expõe readiness em `/api/health`;
- sincroniza o schema Prisma no boot sem aceitar perda destrutiva automaticamente.

O Traefik da VPS usa **file provider**, não labels Docker. Portanto o roteamento público deve continuar versionado no repositório `OARANHA/wandora`. Um candidato está em `docs/traefik-wandora-site.example.yml` para futura integração/revisão no repositório principal.

## Dependências

O build usa `package.json` como fonte de dependências. O repositório pode receber um lockfile posteriormente quando quisermos congelar exatamente a resolução das dependências; o Docker atual não depende da presença dele para construir.

## Limites atuais

A integração de IA existente usa `z-ai-web-dev-sdk`, herdado do ambiente de origem. As rotas têm fallback determinístico, então o site continua funcional sem esse serviço, mas essa integração deve ser substituída por um contrato/provider Wandora antes de ser tratada como dependência de produção.

**Itens de confiança pendentes de dado real do responsável (sem placeholder no site):**

- WhatsApp comercial: `WANDORA.whatsapp` em `src/lib/wandora/config.ts` está vazio; enquanto não houver número real confirmado, nenhum botão ou link de WhatsApp é exibido.
- Boletim por e-mail: exibido como "Em breve", sem formulário nem coleta simulada.
- Instagram, LinkedIn e YouTube: exibidos como "Em breve", sem links para perfis inexistentes.
- Política de privacidade/LGPD: rascunho em `/privacidade` (noindex), pendente de revisão do responsável; faltam razão social/CNPJ, endereço, encarregado (DPO), canal do titular e prazos de retenção.

## Relação com `OARANHA/wandora`

Este repositório é o site público/marketing. O repositório principal continua sendo a autoridade de produto, arquitetura e infraestrutura compartilhada. A integração futura deve ocorrer por contratos explícitos, sem copiar o domínio do Core para dentro do site.


## Porta de entrada da Ana

A rota pública `/contratar` entrega a jornada guiada pela Ana (nome, empresa e e-mail, uma pergunta por vez), com preço **R$ 297/mês** visível antes do cartão e caminho menor **Quero falar com gente antes**. As respostas criam a empresa no Platform Admin (intake interno auditado) e geram o link de pagamento em modo teste já amarrado à empresa. Configuração server-side:

- `WANDORA_HIRE_INTAKE_URL`: URL interna exata `.../internal/v1/platform/intake/elus360-hire` (HTTPS, ou HTTP apenas em host privado).
- `WANDORA_HIRE_INTAKE_TOKEN_FILE` (recomendado, arquivo absoluto 0600) ou `WANDORA_HIRE_INTAKE_TOKEN`: token de serviço do intake; nunca usar `NEXT_PUBLIC_*`.
- `compose.intake.yaml` (opcional, sem deploy nesta fatia): conecta o site à rede privada `wandora-hire` e monta o token read-only.

Sem banco ou backend configurado, o cadastro falha fechado com mensagem amigável e nenhum link é inventado. Ver `docs/ana-porta-de-entrada-v1.md`.

## Production image flow

Production uses GitHub as the image builder and Portainer as the deploy controller:

`GitHub -> GHCR -> Portainer -> Docker`

The `.github/workflows/container.yml` workflow builds the site on pull requests and publishes both `sha-<commit>` and `main` tags to `ghcr.io/oaranha/wandora-site` after a push to `main`.

The Compose file still retains `build.context` for local development, but the default runtime image is the published `ghcr.io/oaranha/wandora-site:main`. This is intentional: Portainer's "Pull and redeploy" must deploy source-code changes even when `compose.yaml` itself did not change.

## Página própria do ELUS360

A rota pública `/elus360` vende o sistema de atendimento (CRM + WhatsApp) com o Félix azul-roxo, preço **R$ 219/mês** visível e CTA para o Payment Link próprio do ELUS360 (`CHECKOUT.elus360`). A Wandora mantém a Ana como oferta principal (`R$ 297/mês`, `/contratar`) e apresenta o ELUS360 apenas como porta lateral leve. O convite para conhecer a Ana fica no rodapé da página do ELUS360. Detalhes e evidências em `docs/separacao-wandora-elus360.md`.
