import { db } from '../config/firebaseConfig';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';

export const seedDatabaseIfNeeded = async (): Promise<void> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'restaurants'));

    // Se o banco já tiver restaurantes, não faz nada
    if (!querySnapshot.empty) {
      return;
    }

    console.log('Alimentando o banco de dados com dados iniciais...');

    // 1. Cadastrar Restaurantes
    await setDoc(doc(db, 'restaurants', 'rest_01'), {
      nome: 'Burgers & Fries',
      categoria: 'Burgers',
      imagemUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });

    await setDoc(doc(db, 'restaurants', 'rest_02'), {
      nome: 'Bella Italia',
      categoria: 'Massas',
      imagemUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500'
    });

    await setDoc(doc(db, 'restaurants', 'rest_03'), {
      nome: 'Sushi House',
      categoria: 'Japonesa',
      imagemUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500'
    });

    // 2. Cadastrar Produtos (Hamburgueria)
    await setDoc(doc(db, 'products', 'prod_01'), {
      nome: 'Super Burger Duplo',
      preco: 32.90,
      descricao: 'Dois blends de carne de 150g, muito queijo e molho da casa.',
      restaurantId: 'rest_01',
      imagemUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
    });

    await setDoc(doc(db, 'products', 'prod_02'), {
      nome: 'Batata Rústica Grande',
      preco: 14.90,
      descricao: 'Batatas fritas com casca, temperadas com páprica e alecrim.',
      restaurantId: 'rest_01',
      imagemUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500'
    });

    // 3. Cadastrar Produtos (Italiano)
    await setDoc(doc(db, 'products', 'prod_03'), {
      nome: 'Fettuccine Alfredo',
      preco: 45.00,
      descricao: 'Massa artesanal ao molho cremoso de parmesão e manteiga.',
      restaurantId: 'rest_02',
      imagemUrl: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500'
    });

    console.log('Banco de dados alimentado com sucesso!');
  } catch (error) {
    console.error('Erro ao alimentar o banco de dados:', error);
  }
};