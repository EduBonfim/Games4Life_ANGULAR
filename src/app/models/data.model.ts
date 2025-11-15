export interface Console {
  id: string;
  name: string;
  price: number;
  image: string;
}

export interface Game {
  id: string;
  name: string;
  price: number;
  console: string;
  image: string;
}

export interface Accessory {
  id: string;
  name: string;
  price: number;
  image: string;
  console: string;
}

export interface Client {
  name: string;
  cpf: string;
  email: string;
  phone: string;
  username?: string;
  password?: string;
  addresses?: Address[];
}

export interface Rental {
  id: number;
  client: Client;
  consoleId: string;
  plan: string;
  gameIds: string[];
  accessoryIds: string[];
  purchaseOption: boolean;
  totalPrice: number;
  orderDate: string;
}

export interface Address {
  address: string; // logradouro
  number: string;
  district: string; // bairro
  cep: string;
  city?: string;
  uf?: string;
  reference?: string;
  type: 'Casa' | 'Trabalho';
  default?: boolean;
}