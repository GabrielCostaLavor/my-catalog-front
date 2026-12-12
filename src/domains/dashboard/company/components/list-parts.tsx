import { Search } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";

export const PAGE_SIZE = 20;

interface ListHeaderProps {
  title: string;
  subtitle: string;
  /** Ação opcional exibida à direita do título (ex.: botão "Novo"). */
  action?: ReactNode;
}

export function ListHeader({ title, subtitle, action }: ListHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

interface SearchBarProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function SearchBar({ value, placeholder, onChange, onSubmit }: SearchBarProps) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") onSubmit();
  };
  return (
    <div className="flex max-w-lg gap-3">
      <div className="relative flex-1">
        <Search
          className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border bg-background pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
      </div>
      <button
        type="button"
        onClick={onSubmit}
        className="h-10 rounded-xl border bg-background px-4 text-sm font-semibold transition-colors hover:bg-muted"
      >
        Buscar
      </button>
    </div>
  );
}

interface TableCardProps {
  loading: boolean;
  empty: boolean;
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyHint: string;
  children: ReactNode;
  footer: ReactNode;
}

export function TableCard({
  loading,
  empty,
  emptyIcon,
  emptyTitle,
  emptyHint,
  children,
  footer,
}: TableCardProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="flex-1 overflow-x-auto">
        {loading ? (
          <div className="flex h-52 flex-col items-center justify-center gap-2">
            <div className="size-6 animate-spin rounded-full border-2 border-muted border-t-foreground" />
            <p className="text-sm text-muted-foreground">Carregando...</p>
          </div>
        ) : empty ? (
          <div className="flex h-52 flex-col items-center justify-center gap-3">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              {emptyIcon}
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">{emptyTitle}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{emptyHint}</p>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
      {footer}
    </div>
  );
}

interface PaginationProps {
  shown: number;
  count: number;
  noun: string;
  page: number;
  hasMore: boolean;
  onPage: (page: number) => void;
}

export function Pagination({ shown, count, noun, page, hasMore, onPage }: PaginationProps) {
  const buttonClass =
    "rounded-lg border bg-background px-3.5 py-1.5 text-sm font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-4 border-t bg-muted/30 px-5 py-3.5">
      <span className="text-xs font-medium text-muted-foreground">
        {shown} de {count} {noun}
        {count !== 1 ? "s" : ""} · Pág. {page}/{Math.max(1, Math.ceil(count / PAGE_SIZE))}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className={buttonClass}
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={!hasMore}
          onClick={() => onPage(page + 1)}
          className={buttonClass}
        >
          Próximo
        </button>
      </div>
    </div>
  );
}

export const thClass =
  "px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground";
