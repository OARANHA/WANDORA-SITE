import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/wandora/footer";
import { Nav } from "@/components/wandora/nav";

export const metadata: Metadata = {
  title: "Privacidade — Wandora (rascunho)",
  description:
    "Rascunho da política de privacidade e LGPD do site público da Wandora, pendente de revisão e complemento dos dados legais.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivacidadePage() {
  return (
    <div className="privacy-page">
      <Nav home={false} />

      <main className="privacy-main">
        <div className="shell">
          <a href="/" className="privacy-back">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para o site
          </a>

          <h1 className="privacy-title">LGPD e privacidade</h1>

          <div className="privacy-draft" role="note" data-testid="privacy-draft-banner">
            <strong>Rascunho — pendente de revisão</strong>
            Esta página é um rascunho preparado para revisão do responsável pela
            Wandora. Ela ainda não é a política oficial: os dados legais da
            empresa, o encarregado (DPO), o canal de atendimento ao titular e os
            prazos de retenção estão pendentes de preenchimento e revisão antes
            da publicação oficial.
          </div>

          <section>
            <h2>Quem trata os seus dados</h2>
            <p>
              Este site público é operado pela Wandora. Os dados de identificação
              da empresa (razão social, CNPJ e endereço), o nome do encarregado
              pelo tratamento de dados (DPO) e o canal oficial para exercer os
              direitos da LGPD ainda não foram informados pelo responsável e
              constam como <span className="privacy-pending">pendente</span>.
            </p>
          </section>

          <section>
            <h2>O que este site coleta hoje</h2>
            <ul>
              <li>
                <strong>Diagnóstico de IA:</strong> as respostas das 7 perguntas
                e o resultado calculado são gravados para gerar o seu diagnóstico.
                O contato (nome, empresa, WhatsApp e e-mail) só é gravado se você
                preencher o formulário de contato e marcar o consentimento.
              </li>
              <li>
                <strong>Eventos de uso do diagnóstico:</strong> registros de
                início, conclusão, reinício e clique de contato, usados para
                estatísticas agregadas e melhoria da experiência.
              </li>
              <li>
                <strong>Contato pelo site:</strong> quando você envia o formulário
                de contato, o formulário “Quero falar com gente antes” ou o
                cadastro guiado da Ana, os dados informados (nome, empresa,
                e-mail, telefone/WhatsApp e, no cadastro, os dados da empresa)
                são enviados para a equipe da Wandora e seus sistemas internos
                para retorno comercial e preparação da contratação.
              </li>
              <li>
                <strong>Boletim por e-mail e WhatsApp:</strong> este site ainda não
                coleta inscrições no boletim nem direciona para um número de
                WhatsApp. Quando esses canais existirem, esta página será
                atualizada antes da ativação.
              </li>
            </ul>
          </section>

          <section>
            <h2>Para que usamos</h2>
            <p>
              Usamos os dados para entregar o diagnóstico, responder ao seu
              contato, preparar a contratação do Funcionário Digital e entender
              o uso do site de forma agregada. O site não comercializa dados
              pessoais para publicidade.
            </p>
          </section>

          <section>
            <h2>Seus direitos (LGPD — Lei 13.709/2018)</h2>
            <p>
              Você pode pedir confirmação de tratamento, acesso, correção,
              anonimização, portabilidade, eliminação de dados e revogação do
              consentimento. O canal oficial para esses pedidos e o prazo de
              retenção dos registros ainda estão{" "}
              <span className="privacy-pending">pendentes</span> de definição
              pelo responsável da Wandora e serão publicados aqui antes da
              versão oficial.
            </p>
          </section>

          <section>
            <h2>Pendências desta página</h2>
            <ul>
              <li>Razão social, CNPJ e endereço da empresa responsável</li>
              <li>Nome e canal de contato do encarregado (DPO)</li>
              <li>Canal e prazo para pedidos de titulares</li>
              <li>Prazos de retenção e de eliminação por tipo de dado</li>
              <li>Revisão jurídica e aprovação do responsável da Wandora</li>
            </ul>
          </section>
        </div>
      </main>

      <Footer home={false} />
    </div>
  );
}
