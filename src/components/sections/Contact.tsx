import Reveal from "@/components/Reveal";
import ContactForm from "@/components/ContactForm";

export default function Contact() {
    return (
        <section id="contato" className="border-t border-line px-6 py-24 sm:px-10 sm:py-32">
            <Reveal stagger>
                <div className="mb-12 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Contato
                    <span className="ml-auto">04</span>
                </div>

                <h2 className="font-display font-semibold leading-[0.9] tracking-tight text-[clamp(2.5rem,9vw,8rem)]">
                    Vamos conversar<span className="text-accent">.</span>
                </h2>

                <div className="mt-16">
                    <ContactForm />
                </div>

                {/* O endereço direto fica à vista: é a saída para quem usa webmail
                    e não tem cliente de e-mail configurado para o mailto: abrir. */}
                <div className="mt-16 flex flex-wrap gap-x-8 gap-y-2 text-sm uppercase tracking-widest text-muted">
                    <a
                        href="https://github.com/venidobler"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-fg"
                    >
                        GitHub
                    </a>
                    <a
                        href="https://www.linkedin.com/in/venicius-dobler/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-fg"
                    >
                        LinkedIn
                    </a>
                    <a
                        href="mailto:doblerveni@gmail.com"
                        className="normal-case tracking-normal transition-colors hover:text-fg"
                    >
                        doblerveni@gmail.com
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
