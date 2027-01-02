"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function Footer({
  home = true,
  product = "wandora",
}: {
  home?: boolean;
  product?: "wandora" | "elus360";
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const anchor = (hash: string) => (home ? hash : `/${hash}`);

  if (product === "elus360") {
    return (
      <footer className="footer elus-footer">
        <div className="shell">
          <div className="footer-top footer-top-single">
            <div>
              <p className="footer-brand">
                ELUS<span className="acid">360</span>
              </p>
              <p className="footer-tag">
                Seu atendimento no WhatsApp organizado e o seu CRM em dia —
                para você não perder mais cliente por demora.
              </p>
            </div>
          </div>

          <div className="footer-cols">
            <nav className="footer-col" aria-label="ELUS360">
              <h4>ELUS360</h4>
              <ul>
                <li>
                  <a href="/elus360">Início</a>
                </li>
                <li>
                  <a href="#sistema">O que faz</a>
                </li>
                <li>
                  <a href="#como-funciona">Como funciona</a>
                </li>
                <li>
                  <a href="#contratar">Plano R$ 219/mês</a>
                </li>
              </ul>
            </nav>

            <nav className="footer-col" aria-label="Wandora">
              <h4>Wandora</h4>
              <ul>
                <li>
                  <a href="/">Conheça a Wandora</a>
                </li>
                <li>
                  <a href="/contratar">Conheça a Ana</a>
                </li>
              </ul>
            </nav>

            <nav className="footer-col" aria-label="Dúvidas">
              <h4>Ajuda</h4>
              <ul>
                <li>
                  <a href="#duvidas">Dúvidas frequentes</a>
                </li>
                <li>
                  <a href="#contratar">Começar agora</a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} ELUS360 — sistema de atendimento e CRM</span>
            <span>Feito para o dono do negócio. ✦</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <div>
            <p className="footer-brand">
              Wan<span className="acid">dora</span>
            </p>
            <p className="footer-tag">
              Seu próximo parceiro de equipe. Funcionários digitais com IA para
              pequenas e médias empresas — contrate, treine, gerencie e avalie
              junto com a sua equipe humana.
            </p>
          </div>

          <div className="footer-news">
            <label htmlFor="news-email">Boletim do futuro do trabalho</label>
            <form
              className="news-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSent(true);
              }}
            >
              <input
                id="news-email"
                type="email"
                required
                placeholder="seu@email.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={sent}
              />
              <button type="submit" disabled={sent}>
                {sent ? "Inscrito ✓" : "Assinar"}
              </button>
            </form>
            {sent && (
              <p className="news-ok" role="status">
                Valeu! Você entra na próxima turma do boletim.
              </p>
            )}
          </div>
        </div>

        <div className="footer-cols">
          <nav className="footer-col" aria-label="Produto">
            <h4>Produto</h4>
            <ul>
              <li>
                <a href={anchor("#diagnostico")}>Diagnóstico de IA</a>
              </li>
              <li>
                <a href={anchor("#equipe")}>Equipe de funcionários</a>
              </li>
              <li>
                <a href={anchor("#o-que-e")}>O que é a Wandora</a>
              </li>
              <li>
                <a href={anchor("#como-funciona")}>Como funciona</a>
              </li>
              <li>
                <a href="/elus360">Conheça o ELUS360</a>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Informações">
            <h4>Info</h4>
            <ul>
              <li>
                <a href={anchor("#faq")}>Dúvidas frequentes</a>
              </li>
              <li>
                <a href={anchor("#faq")}>LGPD e privacidade</a>
              </li>
              <li>
                <a href={anchor("#captura")}>Falar com a Wandora</a>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Social">
            <h4>Social</h4>
            <ul>
              <li>
                <a href={anchor("#diagnostico")}>WhatsApp</a>
              </li>
              <li>
                <a href={anchor("#topo")}>Instagram</a>
              </li>
              <li>
                <a href={anchor("#topo")}>LinkedIn</a>
              </li>
              <li>
                <a href={anchor("#topo")}>YouTube</a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Wandora — Seu próximo parceiro de equipe</span>
          <span>Não substituímos o seu time. A gente escala. ✦</span>
        </div>
      </div>
    </footer>
  );
}
