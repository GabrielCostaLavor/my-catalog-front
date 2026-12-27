import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  buttonClassName?: string;
}

const Pagination = ({ page, totalPages, onPageChange, buttonClassName }: PaginationProps) => {
  if (totalPages < 2) return null;

  const goTo = (target: number) => {
    onPageChange(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Páginas">
      <Button variant="outline" className={buttonClassName} disabled={page <= 1} onClick={() => goTo(page - 1)}>
        Anterior
      </Button>
      <span className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </span>
      <Button variant="outline" className={buttonClassName} disabled={page >= totalPages} onClick={() => goTo(page + 1)}>
        Próxima
      </Button>
    </nav>
  );
};

export default Pagination;
