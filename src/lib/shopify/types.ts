export interface ShopifyImage {
  url: string;
  altText: string | null;
  width: number;
  height: number;
}

export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifySelectedOption {
  name: string;
  value: string;
}

export interface ShopifyVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: ShopifySelectedOption[];
  price: ShopifyMoney;
  image: ShopifyImage | null;
}

export interface ShopifyProductOption {
  name: string;
  values: string[];
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  options: ShopifyProductOption[];
  variants: {
    nodes: ShopifyVariant[];
  };
  priceRange: {
    minVariantPrice: ShopifyMoney;
    maxVariantPrice: ShopifyMoney;
  };
  images: {
    nodes: ShopifyImage[];
  };
}

export interface ShopifyCollection {
  title: string;
  products: {
    nodes: ShopifyProduct[];
  };
}

export interface CollectionQueryResponse {
  data: {
    collection: ShopifyCollection | null;
  };
}
