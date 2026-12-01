// Hook simples para analytics
export const useAnalytics = () => {
  const isAnalyticsActive = typeof window !== 'undefined' && !!window.gtag;

  const trackPageView = (path: string, title?: string) => {
    if (isAnalyticsActive && window.gtag) {
      window.gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: path,
        page_title: title,
      });
    }
  };

  const trackEvent = (action: string, parameters?: any) => {
    if (isAnalyticsActive && window.gtag) {
      window.gtag('event', action, parameters);
    }
  };

  const trackEcommerceEvent = (eventName: string, eventData: any) => {
    if (isAnalyticsActive && window.gtag) {
      window.gtag('event', eventName, eventData);
      console.log('✅ Evento enviado com sucesso');
    } else {
    }
  };

  return { isAnalyticsActive, trackPageView, trackEvent, trackEcommerceEvent };
};

// Provider simples (sem JSX)
export const AnalyticsProvider = ({ children }: { children: any }) => children;

// Declaração global para TypeScript
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}