import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STORE_THEMES } from "@/templates";
import desktop1 from "./assets/template-1-desktop.webp";
import mobile1 from "./assets/template-1-mobile.webp";
import desktop2 from "./assets/template-2-desktop.webp";
import mobile2 from "./assets/template-2-mobile.webp";
import desktop3 from "./assets/template-3-desktop.webp";
import mobile3 from "./assets/template-3-mobile.webp";
import desktop4 from "./assets/template-4-desktop.webp";
import mobile4 from "./assets/template-4-mobile.webp";
import desktop5 from "./assets/template-5-desktop.webp";
import mobile5 from "./assets/template-5-mobile.webp";

/** Telas reais de cada template, com lojas de exemplo. */
const SCREENS: Record<string, { desktop: string; mobile: string }> = {
  "template-1": { desktop: desktop1, mobile: mobile1 },
  "template-2": { desktop: desktop2, mobile: mobile2 },
  "template-3": { desktop: desktop3, mobile: mobile3 },
  "template-4": { desktop: desktop4, mobile: mobile4 },
  "template-5": { desktop: desktop5, mobile: mobile5 },
};

const THEMES = STORE_THEMES.filter(({ value }) => SCREENS[value]);

/** O visitante escolhe o ramo e vê a loja correspondente. */
const Showcase = () => (
  <Tabs defaultValue="template-2">
    <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
      {THEMES.map(({ value, label }) => (
        <TabsTrigger
          key={value}
          value={value}
          className="min-h-11 rounded-full border border-foreground px-5 text-base text-foreground data-[state=active]:bg-foreground data-[state=active]:text-background"
        >
          {label}
        </TabsTrigger>
      ))}
    </TabsList>

    {THEMES.map(({ value, label, description }) => (
      <TabsContent key={value} value={value} className="mt-8">
        <div className="relative pb-10 sm:pb-16 sm:pr-16 lg:pr-28">
          <img
            src={SCREENS[value].desktop}
            alt={`Loja no modelo ${label}, no computador`}
            width={1280}
            height={800}
            loading="lazy"
            className="w-full rounded-lg border border-foreground/15 shadow-2xl"
          />
          <img
            src={SCREENS[value].mobile}
            alt={`A mesma loja no celular`}
            width={390}
            height={800}
            loading="lazy"
            className="absolute bottom-0 right-0 w-[26%] max-w-[230px] rounded-2xl border-4 border-foreground bg-foreground shadow-2xl sm:rounded-[1.75rem] sm:border-8"
          />
        </div>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">{description}</p>
      </TabsContent>
    ))}
  </Tabs>
);

export default Showcase;
