import * as THREE from "three";

/**
 * Texturas desenhadas em canvas. Dependem de `document`, então só podem ser
 * chamadas no cliente — o HeroPyramid entra por dynamic com ssr: false.
 */

/** Creme da marca. Fixo: o V não acompanha a cor da identidade. */
export const CREME = "#F2F0EB";

/**
 * O "V" do wordmark, o mesmo path de public/brand/veni-logo.svg que já aparece
 * em Logo.tsx e no icon.svg.
 *
 * Desenhado com Path2D em vez de carregar um arquivo porque não existe asset do
 * V isolado com fundo transparente: o icon.svg tem o quadrado escuro atrás (é
 * favicon) e o veni-logo é o wordmark inteiro. Assim também sai síncrono, sem
 * Suspense e sem risco de 404.
 */
const V_PATH =
    "M218.9 456H127.2C117.4 456 111.567 451.1 109.7 441.3L1.19999 22C-2.06668 11.2667 2.59999 5.90002 15.2 5.90002H81C90.3333 5.90002 95.9333 10.8 97.8 20.6L171.3 365H174.1L247.6 20.6C249.467 10.8 255.067 5.90002 264.4 5.90002H330.2C341.867 5.90002 346.533 11.2667 344.2 22L235.7 441.3C233.367 451.1 227.767 456 218.9 456Z";

/** Caixa do glifo dentro do viewBox original (0 0 1154 456). */
const V_CAIXA = { x: 0, y: 5.9, largura: 345, altura: 450.1 };

const LARGURA = 420;
const ALTURA = 512;
/** Quanto da altura do canvas o glifo ocupa. */
const OCUPACAO = 0.9;

/**
 * Proporção da textura. O plano do billboard tem que derivar a altura daqui: um
 * plano quadrado esticaria o V na horizontal.
 */
export const V_ASPECTO = LARGURA / ALTURA;

export function criarTexturaV() {
    const cv = document.createElement("canvas");
    cv.width = LARGURA;
    cv.height = ALTURA;

    const c = cv.getContext("2d");
    if (!c) return null;

    const escala = (ALTURA * OCUPACAO) / V_CAIXA.altura;
    const deslocaX = (LARGURA - V_CAIXA.largura * escala) / 2 - V_CAIXA.x * escala;
    const deslocaY = (ALTURA - V_CAIXA.altura * escala) / 2 - V_CAIXA.y * escala;

    c.clearRect(0, 0, LARGURA, ALTURA);
    c.fillStyle = CREME;
    c.translate(deslocaX, deslocaY);
    c.scale(escala, escala);
    c.fill(new Path2D(V_PATH));

    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 8;
    // textura de cor: sem isso o creme sai claro demais no three moderno
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

/**
 * Ponto redondo com queda suave, usado como map da nuvem da cavidade. Fica em
 * espaço linear (o padrão): aqui ele funciona como máscara, e a cor sai do
 * material.
 */
export function criarTexturaPonto() {
    const s = 64;
    const cv = document.createElement("canvas");
    cv.width = cv.height = s;

    const c = cv.getContext("2d");
    if (!c) return null;

    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);

    return new THREE.CanvasTexture(cv);
}
