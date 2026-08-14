"use client";

import dynamic from "next/dynamic";

// Canvas: fora do bundle inicial e nunca no servidor.
// O ssr: false exige que este arquivo seja client component.
const MarcaCaracteres = dynamic(() => import("@/components/MarcaCaracteres"), {
    ssr: false,
});

/**
 * Ícones em contorno e com currentColor: herdando a cor, o
 * transition-colors hover:text-accent do link já arrasta o ícone junto, sem
 * código a mais. Contorno nos dois (os marks oficiais são sólidos) para os
 * glifos não ficarem com pesos visuais diferentes lado a lado.
 */
const propsIcone = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "h-5 w-5 shrink-0",
};

function IconeGitHub() {
    return (
        <svg {...propsIcone}>
            <path d="M9.3 20.4c-4.2 1.3-4.2-2.2-5.9-2.6m11.8 4.8v-3.3a2.9 2.9 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.2-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.4 5.8 2.7 5.8 2.7a4.3 4.3 0 0 0-.1 3.2 4.7 4.7 0 0 0-1.2 3.3c0 4.6 2.8 5.6 5.5 5.9a2.9 2.9 0 0 0-.8 2.2v3.3" />
        </svg>
    );
}

function IconeLinkedIn() {
    return (
        <svg {...propsIcone}>
            <rect x="3" y="3" width="18" height="18" rx="3.2" />
            {/* o "i" */}
            <circle cx="7.6" cy="7.7" r="0.95" fill="currentColor" stroke="none" />
            <path d="M7.6 10.7v6.1" />
            {/* o "n" */}
            <path d="M11.4 16.8v-6.1" />
            <path d="M11.4 13.4a2.7 2.7 0 0 1 5.3 0v3.4" />
        </svg>
    );
}

const social = [
    {
        label: "GitHub",
        href: "https://github.com/venidobler",
        Icone: IconeGitHub,
    },
    {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/venicius-dobler/",
        Icone: IconeLinkedIn,
    },
];

export default function Footer() {
    return (
        // Sem seção de contato aqui: a chamada e o e-mail vivem em sections/Contact.
        <footer className="relative overflow-hidden bg-bg px-6 pb-10 pt-20 sm:px-10">
            {/* Assinatura de fechamento: o padding do footer é cancelado para a
          marca sangrar de ponta a ponta. */}
            <div className="-mx-6 sm:-mx-10">
                <MarcaCaracteres />
            </div>

            <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 text-muted sm:flex-row sm:items-center sm:justify-between">
                <p className="font-sans text-sm">
                    © {new Date().getFullYear()} Venícius Dobler
                </p>

                <ul className="flex gap-6">
                    {social.map((s) => (
                        <li key={s.label}>
                            <a
                                href={s.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2.5 font-sans text-sm transition-colors hover:text-accent"
                            >
                                <s.Icone />
                                {s.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </footer>
    );
}
