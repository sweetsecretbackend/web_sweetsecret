export interface Product {
  id: string;
  name: string;
  description: string | null;
  note: string | null;
  price: number;
  imageUrl: string | null;
  stock: number;
  isActive: boolean;
  category: string | null;
  createdAt: Date;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  province: string;
  country: string;
}
