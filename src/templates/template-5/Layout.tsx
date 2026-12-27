import { cn } from "@/lib/utils";
import WhatsAppButton from "../shared/WhatsAppButton";
import type { LayoutProps } from "../types";
import Footer from "./components/Footer";
import Header from "./components/Header";

const Layout = ({ children, className }: LayoutProps) => (
  <div className={cn("flex min-h-screen flex-col bg-background", className)}>
    <Header />
    {children}
    <Footer />
    <WhatsAppButton message="Olá! Gostaria de saber mais sobre os roteiros." className="bg-secondary" />
  </div>
);

export default Layout;
