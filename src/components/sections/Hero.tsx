"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import PainelIdentidade from "@/components/hero/PainelIdentidade";

gsap.registerPlugin(useGSAP);

// three + R3F ficam fora do bundle inicial, e o ssr: false evita rodar WebGL no
// servidor.
const HeroPyramid = dynamic(() => import("@/components/hero/HeroPyramid"), {
    ssr: false,
});

/**
 * Espelha o --color-accent do @theme em globals.css.
 *
 * Constante em vez de ler o getComputedStyle: a Hero é renderizada no servidor
 * antes de hidratar, e lá não existe `document` para consultar.
 */
const ACCENT_PADRAO = "#ff5c35";

export default function Hero() {
    const container = useRef<HTMLElement>(null);
    const [cor, setCor] = useState(ACCENT_PADRAO);
    const [brilho, setBrilho] = useState(0.7);

    // Reescrever o token no <html> é o que faz a troca alcançar o site inteiro —
    // o ponto de "Dobler.", as bolinhas dos kickers, o hover do footer, o foco
    // dos campos do formulário. No Tailwind v4 as classes de acento são só
    // var(--color-accent), então um style inline sobrescreve todas de uma vez.
    useEffect(() => {
        document.documentElement.style.setProperty("--color-accent", cor);
    }, [cor]);

    useGSAP(
        () => {
            const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
            tl.from(".fade-up", { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 })
                .from(
                    ".reveal-line",
                    { yPercent: 120, duration: 1.2, stagger: 0.12 },
                    "-=0.8"
                );
        },
        { scope: container }
    );

    return (
        <section
            ref={container}
            className="relative flex min-h-screen flex-col overflow-hidden px-6 sm:px-10"
        >
            {/* Camada de fundo. z-0/z-10 em vez de z negativo porque a section não
                cria contexto de empilhamento próprio — um -z-10 mandaria o canvas
                para trás do fundo da página. */}
            <HeroPyramid
                color={cor}
                rimIntensity={brilho}
                className="pointer-events-none absolute inset-0 z-0"
            />

            <div className="relative z-10 flex flex-1 flex-col justify-center">
                <p className="fade-up mb-6 text-sm uppercase tracking-[0.25em] text-muted">
                    Engenheiro de Software
                </p>

                <h1 className="font-display font-semibold leading-[0.9] tracking-tight text-[clamp(3rem,12vw,11rem)]">
                    <span className="block overflow-hidden">
                        <span className="reveal-line block">Venícius</span>
                    </span>
                    <span className="block overflow-hidden">
                        <span className="reveal-line block">
                            Dobler<span className="text-accent">.</span>
                        </span>
                    </span>
                </h1>

                <p className="fade-up mt-8 max-w-xl text-lg text-muted">
                    Desenvolvo sistemas e interfaces com foco em performance,
                    detalhe e experiência.
                </p>
            </div>

            <div className="fade-up relative z-10 flex items-center justify-between gap-4 py-6 text-xs uppercase tracking-widest text-muted">
                <PainelIdentidade
                    cor={cor}
                    brilho={brilho}
                    onCor={setCor}
                    onBrilho={setBrilho}
                />
                <span>Role para baixo ↓</span>
            </div>
        </section>
    );
}