import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { db, auth } from '../config/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import { Restaurant } from '../types/interfaces';
import { seedDatabaseIfNeeded } from '../services/databaseSeeder';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useTheme } from '../context/ThemeContext';
import { FontAwesome } from '@expo/vector-icons';
import ProfileModal from '../components/ProfileModal'; // <-- IMPORTANDO O SEU COMPONENTE COMPACTO

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalPerfilVisible, setModalPerfilVisible] = useState(false);

  const { colors, fontSizeModifier, isDarkMode, toggleTheme, increaseFontSize, decreaseFontSize } = useTheme();
  const user = auth.currentUser;

  useEffect(() => {
    const loadData = async () => {
      try {
        await seedDatabaseIfNeeded();
        const querySnapshot = await getDocs(collection(db, 'restaurants'));
        const list: Restaurant[] = [];
        querySnapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as Restaurant);
        });
        setRestaurants(list);
      } catch (error) {
        console.error("Erro ao buscar restaurantes: ", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* Topo: Boas-vindas e Ícone de Perfil */}
      <View style={styles.headerRow}>
        <Text style={[styles.welcomeText, { color: colors.text, fontSize: 18 + fontSizeModifier }]}>
          Olá, {user?.displayName || 'Cliente'}! 🍕
        </Text>

        <TouchableOpacity onPress={() => setModalPerfilVisible(true)} style={styles.profileIconBtn}>
          <FontAwesome name="user-circle" size={30} color={isDarkMode ? '#FFF' : '#333'} />
        </TouchableOpacity>
      </View>

      {/* ♿ BARRA DE ACESSIBILIDADE */}
      <View style={[styles.accessibilityBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.accessibilityLabel, { color: colors.text, fontSize: 12 + fontSizeModifier }]}>Acessibilidade:</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity onPress={decreaseFontSize} style={styles.accessBtn}>
            <Text style={{ color: colors.text, fontWeight: 'bold' }}>A-</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={increaseFontSize} style={styles.accessBtn}>
            <Text style={{ color: colors.text, fontWeight: 'bold' }}>A+</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleTheme} style={styles.accessBtn}>
            <Text style={{ fontSize: 14 }}>{isDarkMode ? '☀️ Claro' : '🌙 Escuro'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Botões de Atalho */}
      <View style={styles.menuRow}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Cart')}
          style={[styles.menuBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.menuBtnText, { fontSize: 14 + fontSizeModifier }]}>🛒 Ver Carrinho</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('OrderHistory')}
          style={[styles.menuBtn, { backgroundColor: isDarkMode ? '#333' : '#222' }]}
        >
          <Text style={[styles.menuBtnText, { fontSize: 14 + fontSizeModifier }]}>📋 Meus Pedidos</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Restaurantes */}
      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card }]}
            onPress={() => navigation.navigate('RestaurantDetails', { restaurantId: item.id, restaurantName: item.nome })}
          >
            <Image source={{ uri: item.imagemUrl }} style={styles.cardImage} />
            <View style={styles.cardContent}>
              <Text style={[styles.restaurantName, { color: colors.text, fontSize: 16 + fontSizeModifier }]}>{item.nome}</Text>
              <Text style={[styles.restaurantCategory, { color: colors.subText, fontSize: 14 + fontSizeModifier }]}>{item.categoria}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* 👤 MODAL DE PERFIL COMPONENTIZADO E SEPARADO */}
      <ProfileModal
        visible={modalPerfilVisible}
        onClose={() => setModalPerfilVisible(false)}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  welcomeText: { fontWeight: 'bold' },
  profileIconBtn: { padding: 5 },

  menuRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, gap: 10 },
  menuBtn: { flex: 1, height: 45, borderRadius: 8, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  menuBtnText: { color: '#FFF', fontWeight: 'bold' },

  accessibilityBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 8, borderWidth: 1, marginBottom: 15 },
  accessibilityLabel: { fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 8 },
  accessBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, backgroundColor: 'rgba(150,150,150,0.2)', alignItems: 'center', justifyContent: 'center' },

  card: { borderRadius: 10, marginBottom: 15, overflow: 'hidden', elevation: 2 },
  cardImage: { width: '100%', height: 135 },
  cardContent: { padding: 12 },
  restaurantName: { fontWeight: 'bold' },
  restaurantCategory: { marginTop: 4 }
});