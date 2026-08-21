"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMovimentoReduzido } from "@/lib/motion";
import { FIXO, alvoDoCampo, montarPecas } from "./piramide";
import { V_ASPECTO, criarTexturaPonto, criarTexturaV } from "./texturas";

export type HeroPyramidProps = {
    /** Cor da identidade: recolore pontos, arestas e luz de contorno. */
    color?: string;
    /** Intensidade da luz de contorno. Faixa 0.15–2. */
    rimIntensity?: number;
    /** Pós-processamento. */
    bloom?: boolean;
    /** Posicionamento do wrapper (absolute inset-0, etc.). */
    className?: string;
};

const RIM_MINIMO = 0.15;

/** Largura do V em unidades de mundo. A altura sai da proporção da textura. */
const V_LARGURA = 0.3;

/** Abaixo disso a pirâmide centraliza e encolhe, para não brigar com o texto. */
const LARGURA_COMPACTA = 768;
/** Largura de referência onde a pirâmide fica em escala 1. */
const LARGURA_PLENA = 1400;
/** Quanto da largura visível a pirâmide desloca para a direita no desktop. */
const DESLOCAMENTO = 0.14;

/**
 * Ponteiro normalizado (-1..1) num ref.
 *
 * Escuta na window, não no canvas: é isso que permite ao canvas ficar com
 * pointer-events: none — os links da hero continuam clicáveis e a cena ainda
 * reage ao mouse.
 */
function usePonteiro() {
    const alvo = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const onMove = (e: PointerEvent) => {
            alvo.current.x = (e.clientX / window.innerWidth) * 2 - 1;
            alvo.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
        };
        const recentrar = () => {
            alvo.current.x = 0;
            alvo.current.y = 0;
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("mouseleave", recentrar);
        window.addEventListener("blur", recentrar);

        return () => {
            window.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("mouseleave", recentrar);
            window.removeEventListener("blur", recentrar);
        };
    }, []);

    return alvo;
}

function Cena({
    color,
    rimIntensity,
    reduzido,
}: {
    color: string;
    rimIntensity: number;
    reduzido: boolean;
}) {
    // Geometria e texturas são construídas uma vez: sem o useMemo o sorteio dos
    // pontos da cavidade se refaria a cada render.
    const { solidos, cavidade } = useMemo(() => montarPecas(), []);
    const texturaV = useMemo(() => criarTexturaV(), []);
    const texturaPonto = useMemo(() => criarTexturaPonto(), []);

    const grupo = useRef<THREE.Group>(null);
    const tilt = useRef<THREE.Group>(null);
    const cavidadeRef = useRef<THREE.Group>(null);
    const vRef = useRef<THREE.Mesh>(null);

    // As peças móveis na mesma ordem de `bases`: os 14 sólidos e, por último, a
    // cavidade.
    const moveis = useRef<(THREE.Object3D | null)[]>([]);
    const bases = useMemo(
        () => [...solidos.map((s) => s.posicao), cavidade.posicao],
        [solidos, cavidade]
    );

    const alvo = usePonteiro();
    const suave = useRef({ x: 0, y: 0 });
    const desejado = useMemo(() => new THREE.Vector3(), []);
    const posMundo = useMemo(() => new THREE.Vector3(), []);
    const { camera, size, viewport } = useThree();

    // O deslocamento sai da largura visível em unidades de mundo, não de um
    // número fixo: assim "um pouco à direita" continua sendo a mesma fração da
    // tela em qualquer proporção de janela.
    const compacto = size.width < LARGURA_COMPACTA;
    const escala = THREE.MathUtils.clamp(size.width / LARGURA_PLENA, 0.55, 1);
    const deslocX = compacto ? 0 : viewport.width * DESLOCAMENTO;

    useFrame((_, dt) => {
        const s = suave.current;

        // Suavização em dois estágios (o ponteiro já entra amortecido pelo
        // browser): é o que dá o movimento lento do protótipo.
        if (!reduzido) {
            s.x += (alvo.current.x - s.x) * FIXO.resposta;
            s.y += (alvo.current.y - s.y) * FIXO.resposta;
        }

        const alvoX = s.x * FIXO.raioCampo;
        const alvoZ = s.y * FIXO.raioCampo;

        for (let i = 0; i < bases.length; i++) {
            const obj = moveis.current[i];
            const base = bases[i];
            if (!obj) continue;

            if (reduzido) {
                obj.position.copy(base);
                continue;
            }
            alvoDoCampo(base, alvoX, alvoZ, desejado);
            obj.position.lerp(desejado, 0.2);
        }

        if (tilt.current) {
            tilt.current.rotation.y = s.x * FIXO.inclinacao;
            tilt.current.rotation.x = -s.y * FIXO.inclinacao * 0.6;
        }
        if (grupo.current && !reduzido) {
            grupo.current.rotation.y += FIXO.idle * dt;
        }

        // O V acompanha a posição do tetraedro de destaque no mundo, mas fica
        // sempre em pé virado para a câmera.
        if (cavidadeRef.current && vRef.current) {
            cavidadeRef.current.getWorldPosition(posMundo);
            vRef.current.position.copy(posMundo);
            vRef.current.quaternion.copy(camera.quaternion);
        }
    });

    return (
        <>
            <ambientLight intensity={0.35} />
            {/* key light neutra: modela o volume, não carrega a identidade */}
            <directionalLight position={[4, 5, 4]} intensity={2.4} />
            <directionalLight
                position={[-4, -1, -2]}
                intensity={rimIntensity}
                color={color}
            />

            {/* Enquadramento por fora do grupo que gira: aqui dentro, o giro idle
          passaria a orbitar em torno do ponto deslocado em vez do próprio eixo. */}
            <group position={[deslocX, 0, 0]} scale={escala}>
                <group ref={grupo}>
                    <group ref={tilt}>
                        <group rotation={[-Math.PI / 2, 0, 0]}>
                            {solidos.map((peca, i) => (
                                <mesh
                                    key={i}
                                    ref={(el) => {
                                        moveis.current[i] = el;
                                    }}
                                    geometry={peca.geo}
                                    position={peca.posicao}
                                    scale={FIXO.folga}
                                >
                                    <meshStandardMaterial
                                        color={FIXO.corBase}
                                        metalness={0.15}
                                        roughness={0.35}
                                        flatShading
                                        side={THREE.DoubleSide}
                                    />
                                </mesh>
                            ))}

                            <group
                                ref={(el) => {
                                    cavidadeRef.current = el;
                                    moveis.current[solidos.length] = el;
                                }}
                                position={cavidade.posicao}
                                scale={FIXO.folga}
                            >
                                {/* casca translúcida: deixa enxergar a cavidade por dentro */}
                                <mesh geometry={cavidade.casca} renderOrder={0}>
                                    <meshStandardMaterial
                                        color="#141518"
                                        metalness={0.1}
                                        roughness={0.5}
                                        flatShading
                                        transparent
                                        opacity={0.15}
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>

                                <points geometry={cavidade.pontos} renderOrder={1}>
                                    <pointsMaterial
                                        color={color}
                                        size={0.05}
                                        map={texturaPonto}
                                        transparent
                                        depthWrite={false}
                                        sizeAttenuation
                                        blending={THREE.AdditiveBlending}
                                    />
                                </points>

                                <lineSegments geometry={cavidade.arestas} renderOrder={2}>
                                    <lineBasicMaterial color={color} transparent opacity={0.9} />
                                </lineSegments>
                            </group>
                        </group>
                    </group>
                </group>
            </group>

            {/* Fora do grupo da pirâmide: recebe a posição do mundo por frame, e
          assim não herda o giro nem a inclinação. Por estar de fora, precisa da
          mesma escala — senão ficaria gigante sobre a pirâmide encolhida. */}
            <mesh ref={vRef} renderOrder={999} scale={escala}>
                <planeGeometry args={[V_LARGURA, V_LARGURA / V_ASPECTO]} />
                <meshBasicMaterial
                    map={texturaV}
                    transparent
                    depthTest={false}
                    side={THREE.DoubleSide}
                    toneMapped={false}
                />
            </mesh>
        </>
    );
}

export default function HeroPyramid({
    // espelha o --color-accent do @theme em globals.css
    color = "#ff5c35",
    rimIntensity = 0.7,
    bloom = true,
    className,
}: HeroPyramidProps) {
    const wrap = useRef<HTMLDivElement>(null);
    const [visivel, setVisivel] = useState(true);
    const reduzido = useMovimentoReduzido();

    useEffect(() => {
        const el = wrap.current;
        if (!el) return;
        const io = new IntersectionObserver((entradas) =>
            setVisivel(entradas.some((e) => e.isIntersecting))
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // "demand" congelaria o giro idle, então ele serve só ao frame estático do
    // reduced motion; para pausar fora da viewport quem serve é "never".
    const frameloop = reduzido ? "demand" : visivel ? "always" : "never";

    return (
        <div ref={wrap} className={className}>
            <Canvas
                dpr={[1, 2]}
                frameloop={frameloop}
                // alpha e sem scene.background: o fundo da página aparece por
                // baixo, senão sobraria um retângulo preto sobre o --color-bg
                gl={{ alpha: true, antialias: true }}
                camera={{ fov: 45, position: [2.6, 1.4, 4.6], near: 0.1, far: 100 }}
                onCreated={(state) => state.camera.lookAt(0, 0, 0)}
            >
                <Cena
                    color={color}
                    rimIntensity={Math.max(RIM_MINIMO, rimIntensity)}
                    reduzido={reduzido}
                />

                {/* Corte alto de propósito: os sólidos são #EDEDED sob uma key light
            forte e acenderiam inteiros num threshold baixo. Os pontos passam
            mesmo assim porque são aditivos, e o V porque é basic sem tone
            mapping. Se ainda assim os sólidos brilharem, o caminho é o
            SelectiveBloom do drei. */}
                {bloom && (
                    <EffectComposer enableNormalPass={false}>
                        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={0.6} />
                    </EffectComposer>
                )}
            </Canvas>
        </div>
    );
}
