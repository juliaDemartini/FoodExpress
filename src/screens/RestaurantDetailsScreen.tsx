import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { db } from '../config/firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Product } from '../types/interfaces';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext'; // <-- IMPORTANTE

type DetailsScreenRouteProp = RouteProp<RootStackParamList, 'RestaurantDetails'>;

export default function RestaurantDetailsScreen() {
  const route = useRoute<DetailsScreenRouteProp>();
  const { restaurantId, restaurantName } = route.params;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const { colors, fontSizeModifier } = useTheme(); // <-- PUXANDO TEMA

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, 'products'), where('restaurantId', '==', restaurantId));
        const querySnapshot = await getDocs(q);
        const list: Product[] = [];
        querySnapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as Product);
        });
        setProducts(list);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [restaurantId]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.menuTitle, { color: colors.text, fontSize: 20 + fontSizeModifier }]}>
        Cardápio de {restaurantName}
      </Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Image source={{ uri: item.imagemUrl }} style={styles.productImage} />
            <View style={styles.productInfo}>
              <Text style={[styles.productName, { color: colors.text, fontSize: 16 + fontSizeModifier }]}>{item.nome}</Text>
              <Text style={[styles.productDescription, { color: colors.subText, fontSize: 12 + fontSizeModifier }]}>{item.descricao}</Text>
              <Text style={[styles.productPrice, { color: colors.primary, fontSize: 15 + fontSizeModifier }]}>
                R$ {item.preco.toFixed(2).replace('.', ',')}
              </Text>

              <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => { addToCart(item); Alert.alert('Adicionado!', `${item.nome} foi para a sacola.`); }}>
                <Text style={styles.addBtnText}>Adicionar ao Carrinho</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  menuTitle: { fontWeight: 'bold', marginBottom: 15 },
  productCard: { flexDirection: 'row', borderRadius: 8, marginBottom: 15, padding: 10, elevation: 1, borderWidth: 1 },
  productImage: { width: 90, height: 90, borderRadius: 6 },
  productInfo: { flex: 1, marginLeft: 12, justifyContent: 'space-between' },
  productName: { fontWeight: 'bold' },
  productDescription: { marginVertical: 4 },
  productPrice: { fontWeight: 'bold' },
  addBtn: { paddingVertical: 8, borderRadius: 6, alignItems: 'center', marginTop: 8 },
  addBtnText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' }
});