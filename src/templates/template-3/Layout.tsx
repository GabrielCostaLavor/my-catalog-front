import { cn } from "@/lib/utils";
import type { LayoutProps } from "../types";
import Footer from "./components/Footer";
import Header from "./components/Header";
import SlideCart from "./components/SlideCart";

const Layout = ({ children, className }: LayoutProps) => (
  <div className={cn("flex min-h-screen flex-col bg-background", className)}>
    <Header />
    {children}
    <Footer />
    <SlideCart />
  </div>
);

export default Layout;
