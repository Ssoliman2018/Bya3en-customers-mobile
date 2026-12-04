export type ProductCardData = {
  id: string;
  nameAr: string;
  brand: string | null;
  priceEgp: number;
  compareAtEgp: number | null;
  commissionRate: number;
  rating: number | null;
  reviewsCount: number;
  fastDelivery: boolean;
  freeShipping: boolean;
  badgeAr: string | null;
  sellerName: string;
  imageUrl: string | null;
};
