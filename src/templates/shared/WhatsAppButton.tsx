import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBrand } from "./use-brand";

/** Botão flutuante. Some enquanto a empresa não tem telefone nas configurações. */
const WhatsAppButton = ({ message, className }: { message: string; className?: string }) => {
  const url = useBrand().whatsappUrl(message);
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-all hover:scale-110 hover:shadow-xl",
        className,
      )}
      aria-label="Falar no WhatsApp"
    >
      <MessageCircle className="h-7 w-7" aria-hidden />
    </a>
  );
};

export default WhatsAppButton;
