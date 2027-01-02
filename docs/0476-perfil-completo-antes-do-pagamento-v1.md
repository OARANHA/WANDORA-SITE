# 0476 — Dados completos da empresa antes do link de pagamento

- Status: **EM REVISÃO (PR aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `302e7d4eb8aa02c90f557a4b06e745c814cae267`

## Causa raiz

A jornada `/contratar` coletava apenas nome, empresa e e-mail. O intake do Platform Admin criava o link de pagamento sem perfil de provisionamento (`provisioningProfile:false`, sem `prov_*`/`provisioning_version`) e sem custodiar o segredo do bridge, então o webhook do Stripe falhava com `409 secret-missing` e a Ana não era criada no Core.

## Correção

- A jornada agora, depois das três perguntas, mostra a etapa **Dados da empresa** (tipo PJ/PF, razão social/nome completo, CNPJ/CPF, responsável, telefone, CEP, endereço, número, complemento, bairro, cidade, UF e segmento opcional) e só então chama o intake.
- A rota `/api/wandora/contratar` valida o perfil completo, exige que o e-mail de contato seja igual ao e-mail informado, envia `companyProfile` ao intake e só aceita o link quando o retorno confirma `provisioningProfile: true`.
- O e-mail de contato é o mesmo das perguntas; o fuso é o do navegador com fallback `America/Sao_Paulo`.
- Sem perfil completo, nada é criado nem cobrado: a interface e o servidor falham antes de chamar o intake/o pagamento.
- O caminho humano e o preço visível antes do cartão permanecem iguais.

## Verificação local (Node 22.23.2, fora da VPS da Wandora)

- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN** (novos checks de etapa de dados, campos, envio do perfil e exigência de `provisioningProfile` no retorno).
- `npm run typecheck` → exit 0; `npm run lint` → exit 0; `npm run build` → exit 0.
- Sem chamada real a Stripe, Paperclip, Core ou envio de e-mail.

## Pendências

- Merge/deploy deste PR e do PR irmão no `OARANHA/wandora` (custódia do segredo do bridge e perfil obrigatório no Platform Admin) exigem autorização exata do Aranha.
- Repetir o E2E completo após deploy com o arquivo 0600 do segredo do bridge montado no Platform Admin; Stripe continua somente teste.
