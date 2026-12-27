import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { dashboardApi } from "@/lib/api";
import type { IProduct } from "@/lib/types/api";
import type { StoreProduct } from "@/templates/types";
import { useStoreTemplate } from "./StoreShell";
import { toStoreProduct } from "./store-mappers";

/** Visualização do produto no Google Analytics e no Facebook Pixel. */
const trackProductView = ({ id, slug, name }: IProduct) => {
  window.gtag?.("event", "view_product", { product_id: id, product_name: slug || name });
  window.fbq?.("track", "ViewContent", { content_ids: [id], content_name: slug || name });
};

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { ProductDetail } = useStoreTemplate();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [related, setRelated] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const response = await dashboardApi.getProductBySlug(slug);
        const data: IProduct | undefined = response.data?.data;
        if (!data) {
          setProduct(null);
          return;
        }
        setProduct(toStoreProduct(data));
        setRelated(
          (data.product_related ?? [])
            .map((relation: { related_product?: IProduct | null }) => relation.related_product)
            .filter(Boolean)
            .map(toStoreProduct),
        );
        trackProductView(data);
      } catch (error) {
        console.error("Erro ao carregar produto", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  return <ProductDetail product={product} related={related} loading={loading} />;
};

export default ProductDetailPage;
