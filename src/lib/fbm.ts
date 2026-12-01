import { dashboardApi } from './api';

export const initFacebookPixelFromApi = async () => {
  try {
    const response = await dashboardApi.getPlatformSettings();
    const pixelId = response.data?.data?.facebook_pixel_id;
    
    if (pixelId && typeof window !== 'undefined') {
      // Inicializar Facebook Pixel
      (function(f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
        if (f.fbq) return;
        n = f.fbq = function() {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = !0;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = !0;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

      window.fbq('init', pixelId);
      window.fbq('track', 'PageView');
      
      console.log('✅ Facebook Pixel inicializado:', pixelId);
    }
  } catch (error) {
    console.error('Erro ao inicializar Facebook Pixel:', error);
  }
};

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: (...args: any[]) => void;
  }
}