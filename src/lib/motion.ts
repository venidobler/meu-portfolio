"use client";

import { useEffect, useState } from "react";

const CONSULTA = "(prefers-reduced-motion: reduce)";

/**
 * `true` quando o sistema pede movimento reduzido.
 *
 * Começa em `false` e só resolve no efeito: no servidor não há matchMedia, e
 * chutar o valor no primeiro render daria divergência de hidratação.
 */
export function useMovimentoReduzido() {
    const [reduzido, setReduzido] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia(CONSULTA);
        const aplicar = () => setReduzido(mq.matches);
        aplicar();
        mq.addEventListener("change", aplicar);
        return () => mq.removeEventListener("change", aplicar);
    }, []);

    return reduzido;
}
