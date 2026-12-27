import type { ReactNode } from "react";

interface SectionTitleProps {
  eyebrow: string;
  title: string;
  /** Botão à direita. Sem ele, o título fica centralizado. */
  action?: ReactNode;
}

const SectionTitle = ({ eyebrow, title, action }: SectionTitleProps) => (
  <div className={action ? "mb-14 flex items-center justify-between gap-4" : "mb-14 text-center"}>
    <div>
      <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
      <h2 className="text-4xl font-bold md:text-5xl">{title}</h2>
    </div>
    {action}
  </div>
);

export default SectionTitle;
