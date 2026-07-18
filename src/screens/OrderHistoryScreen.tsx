import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebaseConfig';
import { useNavigation } from '@react-navigation/native'; // <-- Adicionado para monitorar o foco da tela

export default function OrderHistoryScreen() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation(); // <-- Puxando navegação

  const buscarHistorico = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const q = query(
        collection(db, "orders"),
        where("userId", "==", userId),
        orderBy("data", "desc")
      );

      const querySnapshot = await getDocs(q);
      const listaPedidos = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setPedidos(listaPedidos);
    } catch (error) {
      console.error("Erro ao buscar histórico:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 SOLUÇÃO DO PROBLEMA 1: Atualizar a tela quando o usuário entra nela
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      buscarHistorico();
    });
    return unsubscribe;
  }, [navigation]);

  // SOLUÇÃO DO PROBLEMA 2: Proteção caso a data do Firebase chegue nula por milissegundos
  const formatarData = (timestamp: any) => {
    if (!timestamp) return 'Processando data...'; // Evita que o app quebre ou esconda o item se o serverTimestamp ainda estiver computando

    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }) + " às " + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#000" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu Histórico de Pedidos</Text>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: any }) => (
          <View style={styles.cardPedido}>
            <Text style={styles.textoStatus}>Status: {item.status}</Text>
            <Text style={styles.textoData}>Realizado em: {formatarData(item.data)}</Text>
            {/* Tratando o total com fallback seguro caso mude o formato */}
            <Text style={styles.textoTotal}>Total: R$ {item.total ? Number(item.total).toFixed(2).replace('.', ',') : '0,00'}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.vazioText}>Nenhum pedido encontrado com a propriedade 'data'.</Text>} // Ajuda no debug!
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  titulo: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  cardPedido: { padding: 16, backgroundColor: '#f9f9f9', borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  textoStatus: { fontWeight: 'bold', color: '#E53935' },
  textoData: { color: '#666', marginVertical: 4, fontSize: 14 },
  textoTotal: { fontWeight: 'bold', fontSize: 16, marginTop: 4 },
  vazioText: { textAlign: 'center', color: '#999', marginTop: 40 }
});