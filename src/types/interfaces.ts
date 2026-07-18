// 1. Tipo para a coleção 'users'
export interface User {
  id: string; // UID gerado pelo Firebase Auth
  nomeCompleto: string;
  email: string;
  createdAt: string;
}

// 2. Tipo para a coleção 'restaurants'
export interface Restaurant {
  id: string; // ID do documento no Firestore
  nome: string;
  imagemUrl: string; // URL vinda do Storage / Banco
  categoria: string;
}

// 3. Tipo para a coleção 'products'
export interface Product {
  id: string;
  nome: string;
  preco: number;
  descricao: string;
  restaurantId: string; // Vínculo com a coleção de restaurantes
  imagemUrl: string;
}

// 4. Tipo para a coleção 'orders'
export interface OrderItem {
  product: Product;
  quantidade: number;
}

export interface Order {
  id?: string;
  usuarioId: string; // ID do cliente logado
  itens: OrderItem[];
  total: number;
  data: string; // Timestamp salvo como string ou data ISO
  status: 'pendente' | 'preparando' | 'em_transito' | 'entregue';
}