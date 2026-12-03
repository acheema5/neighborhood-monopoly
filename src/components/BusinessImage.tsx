import type { BrandBusiness } from "../data/brand";
import { useAppStore } from "../store/useAppStore";
import { StorefrontArt } from "./StorefrontArt";

interface BusinessImageProps {
  business: BrandBusiness;
  className?: string;
  hideSign?: boolean;
  /** Show this photo instead of the stored one (e.g. while previewing a registration). */
  photo?: string | null;
}

/** The merchant's own storefront photo when they've uploaded one, otherwise the illustrated storefront. */
export function BusinessImage({ business, className, hideSign, photo }: BusinessImageProps) {
  const stored = useAppStore((s) => s.businessPhotos[business.id]);
  const src = photo === undefined ? stored : photo;
  if (src) {
    return <img src={src} alt={`${business.name} storefront`} className={`business-photo${className ? ` ${className}` : ""}`} />;
  }
  return <StorefrontArt business={business} className={className} hideSign={hideSign} />;
}
