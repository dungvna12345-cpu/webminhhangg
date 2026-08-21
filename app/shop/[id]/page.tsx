import { env } from "cloudflare:workers";
import { defaultData, normalizeSiteData, type SiteData, type Artwork } from "../../content-data";
import StudioNav from "../../components/StudioNav";
import StudioFooter from "../../components/StudioFooter";
import ProductDetailClient from "./ProductDetailClient";

async function getSiteData(): Promise<SiteData> {
  try {
    const row = await env.DB.prepare("SELECT payload FROM content WHERE id = ?").bind(1).first<{ payload: string }>();
    return normalizeSiteData(row ? JSON.parse(row.payload) : defaultData);
  } catch {
    return defaultData;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteData = await getSiteData();
  const artwork = siteData.artworks.find(a => a.id === Number(id));
  if (!artwork) {
    return {
      title: "M/H Studio — Không tìm thấy tác phẩm",
      description: "Tác phẩm bạn yêu cầu không tồn tại trong bộ lưu trữ của M/H Studio.",
    };
  }

  const title = `M/H Studio — ${artwork.title}`;
  const description = artwork.descriptionEn || artwork.description;
  const imageUrl = artwork.imageUrl;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: imageUrl ? [{ url: imageUrl }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteData = await getSiteData();
  const artwork = siteData.artworks.find(a => a.id === Number(id));

  if (!artwork || artwork.published === false) {
    return (
      <main className="route-page">
        <StudioNav />
        <section className="empty-state" style={{ minHeight: "60vh", display: "grid", placeContent: "center" }}>
          <span>404</span>
          <p>Không tìm thấy tác phẩm nghệ thuật này.</p>
          <a href="/shop" style={{ borderBottom: "1px solid", padding: "10px 0", fontSize: "10px", fontWeight: "bold" }}>
            Quay lại cửa hàng
          </a>
        </section>
        <StudioFooter />
      </main>
    );
  }

  // Filter 3 related products
  const related = siteData.artworks
    .filter(a => a.id !== artwork.id && a.published !== false && a.category === artwork.category)
    .slice(0, 3);

  return (
    <main className="route-page">
      <StudioNav />
      <ProductDetailClient artwork={artwork} siteData={siteData} related={related} />
      <StudioFooter />
    </main>
  );
}
