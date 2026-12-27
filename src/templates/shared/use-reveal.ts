import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Faz o elemento, ou os filhos do `selector`, surgirem quando entram na tela.
 * `content` muda quando a lista chega da API, para os itens novos animarem.
 */
export function useReveal<T extends HTMLElement>(selector?: string, content?: unknown) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = selector ? element.querySelectorAll(selector) : [element];
    if (targets.length === 0) return;

    const context = gsap.context(() => gsap.set(targets, { opacity: 0, y: 30 }));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      context.add(() =>
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "opacity,transform",
        }),
      );
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      context.revert();
    };
  }, [selector, content]);

  return ref;
}
