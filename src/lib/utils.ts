import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BASE_IMAGE_URL = import.meta.env.VITE_URL_IMAGE as string;

const hasProtocol = (url: string) =>
  url.startsWith("http://") || url.startsWith("https://");

export const resolveImageUrl = (url?: string | null) => {
  if (!url) return "";
  return hasProtocol(url) ? url : `${BASE_IMAGE_URL ?? ""}${url}`;
};

export const resolveMediaUrl = resolveImageUrl;

export const sanitizePhoneNumber = (phone: string) => phone.replace(/\D/g, "");

export const buildWhatsappUrl = (phone: string, message?: string) => {
  const sanitized = sanitizePhoneNumber(phone || "");
  if (!sanitized) return null;
  const base = `https://wa.me/${sanitized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};

export const formatStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    won: "Ganho",
    lost: "Perdido",
    in_progress: "Em Andamento",
    cancelled: "Cancelado",
    pending: "Pendente",
    new: "Novo",
  };

  return statusMap[status] || status;
};
