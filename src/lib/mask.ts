/**
 * Máscara de telefone brasileiro.
 *
 * O formato sai da quantidade de dígitos, não de um padrão fixo, para atender
 * fixo e celular sem o campo precisar perguntar qual é qual:
 *
 *   (11) 1234-5678    10 dígitos
 *   (11) 91234-5678   11 dígitos
 *
 * Como descarta tudo que não é dígito antes de formatar, colar um número já
 * pontuado (ou com +55, espaços, traços) também normaliza.
 */
export function mascaraTelefone(valor: string): string {
    let digitos = valor.replace(/\D/g, "");

    // Descarta o código do país de um número colado do WhatsApp/agenda. Só quando
    // passa de 11 dígitos: um número brasileiro válido nunca chega a 12, então
    // aqui o "55" da frente só pode ser país — e o DDD 55 (RS) segue funcionando.
    if (digitos.length > 11 && digitos.startsWith("55")) {
        digitos = digitos.slice(2);
    }

    const d = digitos.slice(0, 11);

    if (!d) return "";
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
