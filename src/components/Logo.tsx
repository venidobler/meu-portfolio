"use client";

import { useId } from "react";

/**
 * Wordmark "VENi" inline (fonte: public/brand/veni-logo.svg).
 *
 * Inline e não <img> para os glifos herdarem currentColor — assim `text-fg`,
 * `text-accent` etc. valem direto no consumidor.
 *
 * O id da <mask> é gerado por instância: com id fixo, duas Logos na mesma página
 * duplicariam o id e o url(#...) da segunda apontaria para a mask da primeira.
 * O replace tira os caracteres que o React 19 usa no useId e que quebrariam a
 * referência de fragmento.
 */
export default function Logo({ className }: { className?: string }) {
    const maskId = `veni-cuts-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

    return (
        <svg
            viewBox="0 0 1154 456"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1154" height="456">
                <rect width="1154" height="456" fill="white" />
                <rect x="0" y="0" width="121" height="83" fill="black" />
                <rect x="1064" y="83" width="90" height="77" fill="black" />
            </mask>
            <g mask={`url(#${maskId})`} fill="currentColor">
                <path d="M218.9 456H127.2C117.4 456 111.567 451.1 109.7 441.3L1.19999 22C-2.06668 11.2667 2.59999 5.90002 15.2 5.90002H81C90.3333 5.90002 95.9333 10.8 97.8 20.6L171.3 365H174.1L247.6 20.6C249.467 10.8 255.067 5.90002 264.4 5.90002H330.2C341.867 5.90002 346.533 11.2667 344.2 22L235.7 441.3C233.367 451.1 227.767 456 218.9 456Z" />
                <path d="M616.139 456H387.239C377.439 456 372.539 451.1 372.539 441.3V20.6C372.539 10.8 377.439 5.90002 387.239 5.90002H616.139C625.472 5.90002 630.139 10.8 630.139 20.6V68.2C630.139 78 625.472 82.9 616.139 82.9H469.839C464.239 82.9 461.439 85.4667 461.439 90.6V181.6C461.439 186.733 464.239 189.3 469.839 189.3H589.539C599.339 189.3 604.239 194.2 604.239 204V251.6C604.239 261.4 599.339 266.3 589.539 266.3H469.839C464.239 266.3 461.439 268.867 461.439 274V371.3C461.439 376.433 464.239 379 469.839 379H616.139C625.472 379 630.139 383.9 630.139 393.7V441.3C630.139 451.1 625.472 456 616.139 456Z" />
                <path d="M752.3 456H694.2C684.4 456 679.5 451.1 679.5 441.3V20.6C679.5 10.8 684.4 5.90002 694.2 5.90002H746.7C756.5 5.90002 763.033 9.16669 766.3 15.7L907.7 281H910.5V20.6C910.5 10.8 915.4 5.90002 925.2 5.90002H983.3C993.1 5.90002 998 10.8 998 20.6V441.3C998 451.1 993.1 456 983.3 456H932.2C921.933 456 914.467 451.333 909.8 442L769.8 181.6H767V441.3C767 451.1 762.1 456 752.3 456Z" />
                <path d="M1153.37 20.6V441.3C1153.37 451.1 1148.47 456 1138.67 456H1079.17C1069.37 456 1064.47 451.1 1064.47 441.3V20.6C1064.47 10.8 1069.37 5.90002 1079.17 5.90002H1138.67C1148.47 5.90002 1153.37 10.8 1153.37 20.6Z" />
                <rect x="327" y="6" width="160" height="77" />
                <rect x="978" y="6" width="160" height="77" />
            </g>
        </svg>
    );
}
