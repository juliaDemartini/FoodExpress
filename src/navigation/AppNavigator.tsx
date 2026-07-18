import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { auth } from '../config/firebaseConfig';
import { onAuthStateChanged, User } from 'firebase/auth'; // <-- IMPORTAMOS O ESCUTADOR NATIVO

// Importações de todas as telas obrigatórias do FoodExpress
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import CartScreen from '../screens/CartScreen';
import RestaurantDetailsScreen from '../screens/RestaurantDetailsScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  RestaurantDetails: { restaurantId: string; restaurantName: string };
  Cart: undefined;
  OrderHistory: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { colors, isDarkMode } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  // 👮 VIGILANTE DE SESSÃO DO FIREBASE
  useEffect(() => {
    const subscriber = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (initializing) setInitializing(false);
    });
    return subscriber; // Desinscreve ao desmontar o componente
  }, [initializing]);

  if (initializing) return null; // Retorna vazio ou um indicador de carregamento inicial

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: isDarkMode ? '#1E1E1E' : '#E11' },
          headerTintColor: '#FFF',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        {user ? (
          // 🔓 ROTAS DO USUÁRIO LOGADO (Se houver usuário, ele entra direto aqui)
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'FoodExpress 🍕' }} />
            <Stack.Screen name="RestaurantDetails" component={RestaurantDetailsScreen} options={{ title: 'Cardápio' }} />
            <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Meu Carrinho 🛍️' }} />
            <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: 'Histórico de Pedidos 📋' }} />
          </>
        ) : (
          // 🔒 ROTAS DE AUTENTICAÇÃO (Se deslogar ou excluir a conta, o app só enxerga essas duas)
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Entrar' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Criar Conta' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}