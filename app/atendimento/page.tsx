"use client";

import Link from "next/link";
import Image from "next/image";

const whatsapp =
  "https://wa.me/5551980339532?text=" +
  encodeURIComponent(
    "Olá! Estou na AuraMeets e preciso de ajuda para escolher um terapeuta."
  );

export default function AtendimentoTeste() {
  return (
    <main className="atendimento">
      <div className="conteudo">
        <div className="logo">
          <Image
            src="/images/logo/logo-mail.png"
            alt="AuraMeets"
            width={150}
            height={150}
            priority
          />
        </div>

        <div className="botoes">
          <Link href="/conhecer-terapeutas" className="botao roxo">
            ESCOLHER MEU TERAPEUTA
          </Link>

          <a
            href={whatsapp}
            className="botao verde"
            target="_blank"
            rel="noopener noreferrer"
          >
            AJUDE A ESCOLHER
          </a>

          <Link href="/terapias" className="botao roxo">ESCOLHA POR TERAPIAS</Link>

          <Link href="/fala-sistemica" className="botao roxo">FALA SISTÊMICA</Link>
        </div>
      </div>

      <style jsx>{`
        .atendimento {
          min-height: 100svh;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e6ded9
            url("/consultorio-aurameets.png")
            center center / cover no-repeat;
          padding: 32px 24px;
          font-family: Arial, Helvetica, sans-serif;
        }

        .conteudo {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 360px;
          gap: 26px;
          position: relative;
          z-index: 1;
        }

        .logo {
          width: 150px;
          height: 150px;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        .botoes {
          display: grid;
          gap: 16px;
          width: 100%;
        }

        .botoes :global(.botao) {
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          width: 100%;
          min-height: 60px;
          padding: 16px 20px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 5px 18px rgba(31, 15, 40, 0.18);
          color: #fff;
          text-align: center;
          text-decoration: none;
          font-family: inherit;
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.5px;
          line-height: 1.4;
          cursor: pointer;
          transition:
            background 0.2s ease,
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .botoes :global(.roxo) {
          background: #572383;
        }

        .botoes :global(.verde) {
          background: #147749;
        }

        .botoes :global(.roxo:hover:not(:disabled)) {
          background: #401962;
        }

        .botoes :global(.verde:hover:not(:disabled)) {
          background: #0b5d36;
        }

        .botoes :global(.botao:hover:not(:disabled)) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(31, 15, 40, 0.25);
        }

        .botoes :global(.botao:disabled) {
          cursor: default;
        }

        .botoes :global(.botao:focus-visible) {
          outline: 3px solid #a268d0;
          outline-offset: 5px;
        }

        @media (max-width: 760px) and (orientation: portrait) {
          .atendimento {
            padding: 24px 20px;
            background-image: url("/consultorio-aurameets-mobile.png");
            align-items: center;
          }

          .conteudo {
            max-width: 320px;
            gap: 22px;
          }

          .logo {
            width: 120px;
            height: 120px;
            border-radius: 16px;
          }

          .logo :global(img) {
            width: 100%;
            height: 100%;
          }

          .botoes {
            gap: 14px;
          }

          .botoes :global(.botao) {
            min-height: 56px;
            font-size: 14px;
            padding: 14px 16px;
          }
        }
      `}</style>
    </main>
  );
}