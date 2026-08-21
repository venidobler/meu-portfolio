import * as THREE from "three";

/**
 * Geometria e matemática da pirâmide da hero — sem React, para ficar testável e
 * fora do ciclo de render.
 *
 * Tudo aqui é porte literal do protótipo `piramide-hero-v2.html`: o lattice
 * A1/A2/A3, a divisão em 15 sólidos, o campo gravitacional e a amostragem
 * uniforme de Rocchini–Cignoni. Os números não são chute — mexer neles muda o
 * visual que já foi aprovado no protótipo.
 */

/** Parâmetros de movimento. Fixos de propósito: não são API do componente. */
export const FIXO = {
    forca: 0.03,
    resposta: 0.05,
    inclinacao: 0.35,
    idle: 0.05,
    folga: 0.94,
    raioCampo: 1.6,
    corBase: "#EDEDED",
} as const;

/** Quantos pontos preenchem a cavidade do tetraedro de destaque. */
const CONTAGEM_PONTOS = 170;

/* ---------- lattice tetraédrico ---------- */

const A1 = new THREE.Vector3(1, 0, 0);
const A2 = new THREE.Vector3(0.5, Math.sqrt(3) / 2, 0);
const A3 = new THREE.Vector3(0.5, Math.sqrt(3) / 6, Math.sqrt(6) / 3);

const P = (i: number, j: number, k: number) =>
    new THREE.Vector3()
        .addScaledVector(A1, i)
        .addScaledVector(A2, j)
        .addScaledVector(A3, k);

/** Centro do tetraedro grande (aresta 3), usado para recentrar tudo na origem. */
const centroGrande = A1.clone().add(A2).add(A3).multiplyScalar(0.75);

const TETRA_FACES = [
    [0, 1, 2],
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3],
];

const OCTA_FACES = [
    [0, 1, 2],
    [0, 1, 3],
    [0, 2, 4],
    [0, 3, 4],
    [1, 2, 5],
    [1, 3, 5],
    [2, 4, 5],
    [3, 4, 5],
];

/**
 * Monta a geometria a partir de vértices e faces, recentrada no próprio
 * centroide — o deslocamento volta como `centro` para virar posição do objeto.
 * Sem índices e com normais calculadas: é o que o flatShading espera.
 */
function buildGeo(verts: THREE.Vector3[], faces: number[][]) {
    const c = new THREE.Vector3();
    verts.forEach((v) => c.add(v));
    c.multiplyScalar(1 / verts.length);

    const pos: number[] = [];
    faces.forEach((f) =>
        f.forEach((vi) => {
            const p = verts[vi].clone().sub(c);
            pos.push(p.x, p.y, p.z);
        })
    );

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return { geo: g, centro: c };
}

/**
 * Ponto uniforme dentro de um tetraedro (algoritmo de Rocchini–Cignoni).
 *
 * Sortear coordenadas baricêntricas direto agruparia os pontos no centro; as
 * dobras abaixo redistribuem o sorteio para que a densidade fique constante no
 * volume inteiro.
 */
function pontoNoTetra(
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3
) {
    let s = Math.random();
    let t = Math.random();
    let u = Math.random();

    if (s + t > 1) {
        s = 1 - s;
        t = 1 - t;
    }
    if (t + u > 1) {
        const tmp = u;
        u = 1 - s - t;
        t = 1 - tmp;
    } else if (s + t + u > 1) {
        const tmp = u;
        u = s + t + u - 1;
        s = 1 - t - tmp;
    }
    const aa = 1 - s - t - u;

    return new THREE.Vector3()
        .addScaledVector(a, aa)
        .addScaledVector(b, s)
        .addScaledVector(c, t)
        .addScaledVector(d, u);
}

/* ---------- montagem ---------- */

export type PecaSolida = {
    geo: THREE.BufferGeometry;
    posicao: THREE.Vector3;
};

export type PecaCavidade = {
    posicao: THREE.Vector3;
    casca: THREE.BufferGeometry;
    arestas: THREE.BufferGeometry;
    pontos: THREE.BufferGeometry;
};

function montarCavidade(verts: THREE.Vector3[]): PecaCavidade {
    const centro = new THREE.Vector3();
    verts.forEach((v) => centro.add(v));
    centro.multiplyScalar(0.25);

    // vértices locais, relativos ao centro do próprio tetraedro
    const L = verts.map((v) => v.clone().sub(centro));

    const { geo: casca } = buildGeo(verts, TETRA_FACES);

    const pares = [
        [0, 1],
        [0, 2],
        [0, 3],
        [1, 2],
        [1, 3],
        [2, 3],
    ];
    const ePos: number[] = [];
    pares.forEach(([m, n]) =>
        ePos.push(L[m].x, L[m].y, L[m].z, L[n].x, L[n].y, L[n].z)
    );
    const arestas = new THREE.BufferGeometry();
    arestas.setAttribute("position", new THREE.Float32BufferAttribute(ePos, 3));

    const pPos: number[] = [];
    for (let n = 0; n < CONTAGEM_PONTOS; n++) {
        // encolhe um pouco para os pontos não encostarem nas faces
        const p = pontoNoTetra(L[0], L[1], L[2], L[3]).multiplyScalar(0.92);
        pPos.push(p.x, p.y, p.z);
    }
    const pontos = new THREE.BufferGeometry();
    pontos.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));

    return { posicao: centro.clone().sub(centroGrande), casca, arestas, pontos };
}

/**
 * Os 15 sólidos que preenchem o tetraedro de aresta 3: 10 tetraedros "para
 * cima" (o do topo vira a cavidade), 1 invertido no meio e 4 octaedros nos vãos.
 */
export function montarPecas() {
    const solidos: PecaSolida[] = [];
    let cavidade: PecaCavidade | null = null;

    const addSolido = (verts: THREE.Vector3[], faces: number[][]) => {
        const { geo, centro } = buildGeo(verts, faces);
        solidos.push({ geo, posicao: centro.clone().sub(centroGrande) });
    };

    for (let k = 0; k <= 2; k++)
        for (let j = 0; j <= 2 - k; j++)
            for (let i = 0; i <= 2 - k - j; i++) {
                const verts = [P(i, j, k), P(i + 1, j, k), P(i, j + 1, k), P(i, j, k + 1)];
                // o tetraedro do topo é o de destaque
                if (i === 0 && j === 0 && k === 2) cavidade = montarCavidade(verts);
                else addSolido(verts, TETRA_FACES);
            }

    // tetraedro invertido do centro
    addSolido([P(1, 1, 1), P(0, 1, 1), P(1, 0, 1), P(1, 1, 0)], TETRA_FACES);

    // octaedros que fecham os vãos
    [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
    ].forEach(([i, j, k]) => {
        const a = P(i + 1, j, k);
        const b = P(i, j + 1, k);
        const c = P(i, j, k + 1);
        const d = P(i + 1, j + 1, k);
        const e = P(i + 1, j, k + 1);
        const f = P(i, j + 1, k + 1);
        addSolido([a, b, c, d, e, f], OCTA_FACES);
    });

    if (!cavidade) throw new Error("piramide: o tetraedro de destaque não foi montado");

    return { solidos, cavidade };
}

/**
 * Deslocamento de uma peça sob o campo do ponteiro, escrito em `saida`.
 *
 * A atração cai com o quadrado da distância, e o `min` impede que a peça
 * ultrapasse o alvo quando já está praticamente em cima dele.
 */
export function alvoDoCampo(
    base: THREE.Vector3,
    alvoX: number,
    alvoZ: number,
    saida: THREE.Vector3
) {
    const dx = alvoX - base.x;
    const dz = alvoZ - base.z;
    const d = Math.hypot(dx, dz);

    if (d <= 1e-4) return saida.copy(base);

    const influencia = FIXO.forca / (1 + d * d);
    const mag = Math.min(influencia, d);
    return saida.set(base.x + (dx / d) * mag, base.y, base.z + (dz / d) * mag);
}
