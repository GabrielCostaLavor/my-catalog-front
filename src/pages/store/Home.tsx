import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";
import { useFacebookPixel } from "@/lib/fb";
import { useAnalytics } from "@/lib/ga";
import { useStoreTemplate } from "./StoreShell";
import { useDeviceBanners, useHomeCatalog, type BannerSource } from "./use-home-data";

type ApiBanner = Omit<BannerSource, "url"> & { media_url: string };

const HomePage = () => {
  const { Home } = useStoreTemplate();
  const [banners, setBanners] = useState<BannerSource[]>([]);
  const deviceBanners = useDeviceBanners(banners);
  const catalog = useHomeCatalog();
  const { isAnalyticsActive, trackPageView } = useAnalytics();
  const { isPixelActive, trackPageView: fbTrackPageView } = useFacebookPixel();

  // GA e Facebook Pixel
  useEffect(() => {
    if (isAnalyticsActive) trackPageView("/", "Home");
    if (isPixelActive) fbTrackPageView("/");
  }, [isAnalyticsActive, isPixelActive]);

  useEffect(() => {
    dashboardApi
      .getPublicBanners()
      .then((res) =>
        setBanners((res.data?.data ?? []).map(({ media_url, ...banner }: ApiBanner) => ({ ...banner, url: media_url }))),
      )
      .catch((error) => console.error("Erro ao carregar os banners", error));
  }, []);

  return <Home banners={deviceBanners} {...catalog} />;
};

export default HomePage;
