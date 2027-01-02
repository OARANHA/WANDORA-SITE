"use client";

import { ArrowRight } from "lucide-react";

export function Nav({ home = true }: { home?: boolean }) {
  const anchor = (hash: string) => (home ? hash : `/${hash}`);
  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Navegação principal">
        <a href={anchor("#topo")} className="nav-logo" aria-label="Wandora — início">
          <span className="nav-logo-mark" aria-hidden="true">
            W
          </span>
          <span className="nav-logo-text">Wandora</span>
        </a>

        <div className="nav-links">
          <a href={anchor("#o-que-e")}>O que é</a>
          <a href={anchor("#equipe")}>Equipe</a>
          <a href={anchor("#diagnostico")}>Diagnóstico</a>
          <a href={anchor("#como-funciona")}>Como funciona</a>
          <a href={anchor("#faq")}>FAQ</a>
        </div>

        <div className="nav-actions">
          <a href="https://app.wandora.com.br" className="nav-login">
            Entrar
          </a>
          <a href="/contratar" className="nav-cta">
            Quero contratar a Ana
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </nav>
    </div>
  );
}
