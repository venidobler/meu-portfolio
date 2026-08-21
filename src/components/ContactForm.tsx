"use client";

import { useState } from "react";
import { mascaraTelefone } from "@/lib/mask";

const DESTINO = "doblerveni@gmail.com";

/**
 * Formulário de contato que monta a mensagem e entrega para o cliente de e-mail
 * já preenchida. Sem backend de propósito: o site é estático na Vercel, e um
 * mailto: mantém assim.
 *
 * Duas limitações que vêm junto com essa escolha:
 *
 *  - Quem usa webmail sem cliente configurado no sistema não vai a lugar nenhum
 *    ao enviar, e hoje não há alternativa visível na página: o endereço direto
 *    foi retirado da seção. Se isso virar problema, o caminho é uma Route
 *    Handler enviando de verdade (Resend ou similar), não repor o link.
 *  - Mensagem muito longa pode estourar o limite de URL de alguns clientes.
 *
 * A validação é a nativa do HTML (required, type="email"): mensagem, foco e
 * tradução saem de graça, sem estado de erro para manter em sincronia.
 */

const campo =
    "w-full border-b border-line bg-transparent py-3 text-fg outline-none transition-colors placeholder:text-muted/50 focus:border-accent";
const rotulo = "block text-xs uppercase tracking-widest text-muted";

export default function ContactForm() {
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [telefone, setTelefone] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [enviado, setEnviado] = useState(false);

    const enviar = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const assunto = `Contato pelo portfólio — ${nome}`;
        // \r\n e não \n: é a quebra que os clientes de e-mail tratam de forma
        // consistente dentro de um mailto:
        const corpo = [
            `Nome: ${nome}`,
            `E-mail: ${email}`,
            telefone ? `Telefone: ${telefone}` : null,
            "",
            mensagem,
        ]
            .filter((l) => l !== null)
            .join("\r\n");

        window.location.href = `mailto:${DESTINO}?subject=${encodeURIComponent(
            assunto
        )}&body=${encodeURIComponent(corpo)}`;

        setEnviado(true);
    };

    return (
        <form onSubmit={enviar} className="max-w-2xl space-y-8">
            <div className="grid gap-8 sm:grid-cols-2">
                <div>
                    <label htmlFor="nome" className={rotulo}>
                        Nome
                    </label>
                    <input
                        id="nome"
                        name="nome"
                        type="text"
                        required
                        autoComplete="name"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className={campo}
                    />
                </div>

                <div>
                    <label htmlFor="email" className={rotulo}>
                        E-mail
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={campo}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="telefone" className={rotulo}>
                    Telefone <span className="normal-case tracking-normal">(opcional)</span>
                </label>
                <input
                    id="telefone"
                    name="telefone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="(00) 00000-0000"
                    value={telefone}
                    onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                    className={campo}
                />
            </div>

            <div>
                <label htmlFor="mensagem" className={rotulo}>
                    Mensagem
                </label>
                <textarea
                    id="mensagem"
                    name="mensagem"
                    required
                    rows={4}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className={`${campo} resize-y`}
                />
            </div>

            <div className="flex flex-wrap items-center gap-6">
                <button
                    type="submit"
                    className="border border-line px-8 py-3 text-sm uppercase tracking-widest text-fg transition-colors hover:border-accent hover:text-accent"
                >
                    Enviar
                </button>

                {enviado && (
                    <p className="text-sm text-muted" role="status">
                        Abrimos seu cliente de e-mail com a mensagem pronta.
                    </p>
                )}
            </div>
        </form>
    );
}
