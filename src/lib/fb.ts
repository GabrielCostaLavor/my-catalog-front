// Hook simples para Facebook Pixel
export const useFacebookPixel = () => {
  const isPixelActive = typeof window !== 'undefined' && !!window.fbq;

  const trackPageView = (path?: string) => {
    if (isPixelActive && window.fbq) {
      window.fbq('track', 'PageView');
    }
  };

  const trackEvent = (action: string, parameters?: any) => {
    if (isPixelActive && window.fbq) {
      window.fbq('track', action, parameters);
    }
  };

  const trackEcommerceEvent = (eventName: string, eventData: any) => {
    if (isPixelActive && window.fbq) {
      // Mapear eventos GA para FB
      const fbEventName = eventName === 'purchase' ? 'Purchase' : 
                         eventName === 'add_to_cart' ? 'AddToCart' : 
                         eventName === 'view_item' ? 'ViewContent' : eventName;
      
      window.fbq('track', fbEventName, eventData);
      console.log('✅ Evento FB enviado com sucesso');
    }
  };

  return { isPixelActive, trackPageView, trackEvent, trackEcommerceEvent };
};

// Provider simples (sem JSX)
export const FacebookPixelProvider = ({ children }: { children: any }) => children;

// Declaração global para TypeScript
declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: (...args: any[]) => void;
  }
}
