import Header from "@/templates/template-1/components/Header";
import Footer from "@/templates/template-1/components/Footer";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-28 pb-16 space-y-12">
        <section className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">Sobre Nós</h1>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            Somos apaixonados por conectar pessoas aos veículos ideais. Desde 2010, entregamos
            experiência, transparência e confiança em cada atendimento.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Nossa história</h2>
            <p className="text-muted-foreground">
              Começamos como uma pequena equipe de entusiastas automotivos e, ao longo dos anos,
              evoluímos para um hub completo de soluções: compra, venda, financiamento e
              consultoria personalizada.
            </p>
            <p className="text-muted-foreground">
              Hoje, contamos com especialistas que acompanham cada etapa do processo, garantindo
              que você faça a melhor escolha com segurança.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl shadow-lg border border-border">
            <img
              src="https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80"
              alt="Equipe em reunião"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        <section className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: "Atendimento humano",
              text: "Consultores dedicados para entender suas necessidades e oferecer o carro certo.",
              img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
            },
            {
              title: "Seleção rigorosa",
              text: "Veículos vistoriados, com histórico verificado e garantia de procedência.",
              img: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=800&q=80",
            },
            {
              title: "Tecnologia e transparência",
              text: "Plataforma digital para comparar opções, simular valores e acompanhar sua compra.",
              img: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=800&q=80",
            },
          ].map((item) => (
            <div key={item.title} className="space-y-3 bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <img src={item.img} alt={item.title} className="h-40 w-full object-cover" />
              <div className="p-4 space-y-2">
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="grid md:grid-cols-2 gap-8 items-center">
          <div className="overflow-hidden rounded-xl shadow-lg border border-border order-2 md:order-1">
            <img
              src="https://images.unsplash.com/photo-1473181488821-2d23949a045a?auto=format&fit=crop&w=1200&q=80"
              alt="Showroom"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4 order-1 md:order-2">
            <h2 className="text-2xl font-semibold">Estrutura completa</h2>
            <p className="text-muted-foreground">
              Showroom amplo, test-drive agendado, avaliação do seu usado e apoio na documentação.
              Tudo em um só lugar para simplificar sua jornada.
            </p>
            <p className="text-muted-foreground">
              Conte com parceiros financeiros e de seguros para encontrar a melhor condição de compra.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
