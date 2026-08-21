"use client";

export type PainelIdentidadeProps = {
    cor: string;
    brilho: number;
    onCor: (cor: string) => void;
    onBrilho: (brilho: number) => void;
};

/** Mesma faixa do protótipo. O mínimo não é zero: sem contorno a forma some. */
export const BRILHO_MIN = 0.15;
export const BRILHO_MAX = 2;

/**
 * Painel de identidade da hero: cor de acento e intensidade da luz de contorno.
 *
 * Componente de apresentação — o estado mora na Hero, que também é quem propaga
 * a cor para o resto do site pela variável CSS.
 *
 * Os pseudo-elementos dos inputs nativos (thumb do range, swatch do color) só
 * são alcançáveis por variante arbitrária; é o que evita CSS global só para
 * dois controles. O thumb usa `bg-accent`, então ele se repinta junto com o
 * resto quando a cor muda.
 */
export default function PainelIdentidade({
    cor,
    brilho,
    onCor,
    onBrilho,
}: PainelIdentidadeProps) {
    return (
        <div className="flex items-center gap-4">
            <label htmlFor="identidade-cor" className="sr-only">
                Cor da identidade
            </label>
            <input
                id="identidade-cor"
                type="color"
                value={cor}
                onChange={(e) => onCor(e.target.value)}
                className="h-6 w-6 shrink-0 cursor-pointer appearance-none rounded-full border border-line bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none"
            />
            <span className="hidden normal-case tracking-normal sm:inline">
                {cor.toUpperCase()}
            </span>

            <label htmlFor="identidade-brilho" className="sr-only">
                Brilho do contorno
            </label>
            <input
                id="identidade-brilho"
                type="range"
                min={BRILHO_MIN}
                max={BRILHO_MAX}
                step={0.05}
                value={brilho}
                onChange={(e) => onBrilho(parseFloat(e.target.value))}
                className="h-[3px] w-20 cursor-pointer appearance-none rounded-full bg-line outline-none sm:w-28 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:bg-accent [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
            />
        </div>
    );
}
