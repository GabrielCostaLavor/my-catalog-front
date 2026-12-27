import { cn } from "@/lib/utils";
import WhatsAppButton from "../shared/WhatsAppButton";
import type { LayoutProps } from "../types";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";

const Layout = ({ children, className }: LayoutProps) => (
  <div className={cn("flex min-h-screen flex-col bg-background", className)}>
    <Navbar />
    {children}
    <Footer />
    <WhatsAppButton message="Olá! Gostaria de mais informações sobre as viagens." className="bg-green-600" />
  </div>
);

export default Layout;
