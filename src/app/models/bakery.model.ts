export interface Product {
  id: number;
  name: string;
  category: 'Brownie' | 'Cake' | 'Cupcake' | 'Cookie';
  description: string;
  basePrice: number;
  stock: number;
  imageUrl: string;
  variants: ('Maida' | 'Ragi')[];
  eggOptions: ('Egg' | 'Eggless')[];
  availableToppings: string[];
}

export interface CartItem {
  product: Product;
  size: '250g' | '500g' | '1kg';
  variant: 'Maida' | 'Ragi';
  eggOption: 'Egg' | 'Eggless';
  toppings: string[];
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  deliveryDate: string;
  items: CartItem[];
  totalAmount: number;
  status: 'Pending' | 'Baking' | 'Out for Delivery' | 'Delivered';
  createdAt: string;
}
