import { useLayoutEffect } from "react";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import painel from "./assets/painel.webp";
import produto from "./assets/produto-mobile.webp";
import { FEATURES, ORDER_STEPS, PLATFORM_NAME, QUESTIONS, SALES_URL, SECTIONS } from "./content";
import OrderMessage from "./OrderMessage";
import Showcase from "./Showcase";
import "./theme.css";

const CONTAINER = "mx-auto w-full max-w-[1240px] px-4 sm:px-8";
const DESCRIPTION = "Catálogo online com a cara da sua loja e pedidos direto no WhatsApp.";

/** Com o WhatsApp de vendas configurado, chama para a conversa; sem ele, mostra os modelos. */
const MainAction = () =>
  SALES_URL ? (
    <Button asChild size="lg" className="h-14 px-7 text-lg font-bold">
      <a href={SALES_URL} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="mr-2 h-5 w-5" aria-hidden />
        Quero meu catálogo
      </a>
    </Button>
  ) : (
    <Button asChild size="lg" className="h-14 px-7 text-lg font-bold">
      <a href="#modelos">
        Ver os modelos
        <ArrowRight className="ml-2 h-5 w-5" aria-hidden />
      </a>
    </Button>
  );

const Wordmark = () => (
  <span className="landing-tag inline-flex items-center gap-2 bg-foreground py-2 pl-5 pr-4 text-lg font-extrabold text-background">
    <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden />
    {PLATFORM_NAME}
  </span>
);

/** Página inicial do site sem empresa (VITE_COMPANY_SLUG vazio): apresenta o produto. */
export default function Landing() {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previous = { title: document.title, description: description?.content ?? "" };
    dataset.template = "landing";
    document.title = `${PLATFORM_NAME} - Catálogo online com pedidos no WhatsApp`;
    if (description) description.content = DESCRIPTION;
    return () => {
      delete dataset.template;
      document.title = previous.title;
      if (description) description.content = previous.description;
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-secondary">
        <div className={`${CONTAINER} flex h-16 items-center justify-between gap-3`}>
          <a href="#inicio" className="shrink-0">
            <Wordmark />
          </a>
          <nav className="hidden gap-7 font-semibold lg:flex" aria-label="Seções">
            {SECTIONS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="underline-offset-4 hover:underline">
                {label}
              </a>
            ))}
          </nav>
          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Acesso">
            <Button asChild variant="ghost" className="px-3 font-semibold hover:bg-foreground/10">
              <Link to="/login">Entrar</Link>
            </Button>
            <Button asChild className="bg-foreground px-3 font-semibold text-background hover:bg-foreground/85 sm:px-4">
              <Link to="/login-admin">Administrador</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section id="inicio" className="overflow-hidden bg-secondary">
          <div className={`${CONTAINER} grid items-center gap-12 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pt-6`}>
            <div className="lg:pb-16">
              <h1 className="text-[2.5rem] sm:text-6xl lg:text-[4.25rem]">
                Sua loja na internet. Seus pedidos no WhatsApp.
              </h1>
              <p className="mt-6 max-w-lg text-lg sm:text-xl">
                Um catálogo com a cara do seu negócio. O cliente escolhe, e o pedido chega pronto, com itens, total e
                contato.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <MainAction />
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-14 border-2 border-foreground bg-transparent px-7 text-lg font-bold hover:bg-foreground hover:text-background"
                >
                  {SALES_URL ? <a href="#modelos">Ver os modelos</a> : <a href="#pedido">Como funciona</a>}
                </Button>
              </div>
            </div>

            <div className="relative mx-auto h-[460px] w-full max-w-[520px] sm:h-[560px]">
              <img
                src={produto}
                alt="Loja de roupas no celular, com a Blusa de Seda Branca por R$ 189,90"
                width={390}
                height={800}
                className="absolute right-2 top-2 w-[250px] rounded-t-[2.25rem] border-x-8 border-t-8 border-foreground bg-foreground sm:right-6 sm:w-[310px]"
              />
              <div className="landing-burst absolute right-0 top-40 flex h-28 w-28 rotate-6 items-center justify-center bg-primary text-center text-base font-extrabold leading-tight text-primary-foreground sm:-right-4 sm:top-56 sm:h-36 sm:w-36 sm:text-xl">
                Pedido
                <br />
                feito!
              </div>
              <OrderMessage className="landing-arrive absolute bottom-6 left-0 w-[236px] sm:bottom-10 sm:w-[280px]" />
            </div>
          </div>
        </section>

        <section id="modelos" className={`${CONTAINER} py-16 lg:py-24`}>
          <h2 className="max-w-3xl text-4xl sm:text-5xl">Um modelo para cada tipo de loja</h2>
          <p className="mb-8 mt-4 max-w-xl text-lg text-muted-foreground">
            Escolha o seu ramo e veja como a loja fica no computador e no celular. As lojas mostradas são exemplos.
          </p>
          <Showcase />
        </section>

        <section id="pedido" className="bg-primary text-primary-foreground">
          <div className={`${CONTAINER} py-16 lg:py-24`}>
            <h2 className="max-w-3xl text-4xl sm:text-5xl">Do clique do cliente até o seu balcão</h2>
            <ol className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
              {ORDER_STEPS.map(({ title, text }, index) => (
                <li key={title}>
                  <h3 className="flex items-center gap-3 text-2xl font-extrabold">
                    {title}
                    {index < ORDER_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-6 w-6 text-secondary lg:block" aria-hidden />
                    )}
                  </h3>
                  <p className="mt-3 max-w-md text-lg leading-relaxed">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-foreground text-background">
          <div className={`${CONTAINER} grid items-center gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-14 lg:py-24`}>
            <div>
              <h2 className="text-4xl sm:text-5xl">Mude a loja e veja antes de publicar</h2>
              <p className="mt-5 text-lg leading-relaxed text-background/85">
                Troque o modelo, a logo e os banners pelo painel. A prévia mostra a sua loja de verdade, com os seus
                produtos, no computador e no celular.
              </p>
            </div>
            <img
              src={painel}
              alt="Painel da loja com a escolha do tema e a pré-visualização ao lado"
              width={1360}
              height={860}
              loading="lazy"
              className="w-full rounded-lg"
            />
          </div>
        </section>

        <section id="recursos" className={`${CONTAINER} py-16 lg:py-24`}>
          <h2 className="max-w-3xl text-4xl sm:text-5xl">O que vem com o catálogo</h2>
          <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
            {FEATURES.map(({ title, items }) => (
              <div key={title} className="border-t-4 border-foreground pt-5">
                <h3 className="text-2xl font-extrabold">{title}</h3>
                <ul className="mt-5 space-y-4">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 text-lg leading-snug">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={3} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="duvidas" className="bg-muted">
          <div className={`${CONTAINER} grid gap-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-14 lg:py-24`}>
            <h2 className="text-4xl sm:text-5xl">Dúvidas comuns</h2>
            <Accordion type="single" collapsible defaultValue={QUESTIONS[0].question}>
              {QUESTIONS.map(({ question, answer }) => (
                <AccordionItem key={question} value={question} className="border-foreground/20">
                  <AccordionTrigger className="text-left text-xl font-bold">{question}</AccordionTrigger>
                  <AccordionContent className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
                    {answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-secondary">
          <div className={`${CONTAINER} flex flex-col items-start gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20`}>
            <h2 className="max-w-2xl text-4xl sm:text-5xl">Ponha seus produtos na frente do cliente</h2>
            <MainAction />
          </div>
        </section>
      </main>

      <footer className="bg-foreground text-background">
        <div className={`${CONTAINER} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between`}>
          <p>
            © {new Date().getFullYear()} {PLATFORM_NAME}
          </p>
          <nav className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Acesso aos painéis">
            <Link to="/login" className="underline-offset-4 hover:underline">
              Painel da loja
            </Link>
            <Link to="/login-admin" className="underline-offset-4 hover:underline">
              Acesso do administrador
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
