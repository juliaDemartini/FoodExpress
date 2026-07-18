import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext'; // <-- IMPORTANTE
import { db, auth } from '../config/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';

export default function CartScreen() {
  const { cart, cartTotal, removeFromCart, clearCart } = useCart();
  const { colors, fontSizeModifier } = useTheme(); // <-- PUXANDO TEMA
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert('Sacola Vazia', 'Adicione itens antes de finalizar o pedido.');
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Erro', 'Usuário não identificado.');
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        userEmail: user.email,
        itens: cart.map(item => ({
          produtoId: item.id,
          nome: item.nome,
          preco: item.preco,
          quantidade: item.quantity
        })),
        total: cartTotal,
        status: 'Pendente',
        data: serverTimestamp()
      });
      Alert.alert('Sucesso! 🎉', 'Pedido enviado com sucesso.', [
        { text: 'OK', onPress: () => { clearCart(); navigation.navigate('Home' as never); } }
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possível processar seu pedido.');
    } finally {
      setLoading(false);
    }
  };

 return (
     <View style={[styles.container, { backgroundColor: colors.background }]}>
       <Text style={[styles.title, { color: colors.text, fontSize: 22 + fontSizeModifier }]}>
         Minha Sacola 🛍️
       </Text>

       {cart.length === 0 ? (
         <Text style={[styles.emptyText, { color: colors.text, fontSize: 16 + fontSizeModifier }]}>
           Sua sacola está vazia...
         </Text>
       ) : (
         <>
           <FlatList
             data={cart}
             keyExtractor={(item) => item.id}
             renderItem={({ item }) => (
               <View style={[styles.itemRow, { borderColor: colors.border || '#eee' }]}>
                 <View style={styles.itemInfo}>
                   <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                   <Text style={[styles.itemName, { color: colors.text, fontSize: 16 + fontSizeModifier }]}>
                     {item.nome}
                   </Text>
                 </View>
                 <Text style={[styles.itemPrice, { color: colors.text }]}>
                   R$ {(item.preco * item.quantity).toFixed(2)}
                 </Text>
                 <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.id)}>
                   <Text style={styles.removeBtnText}>Remover</Text>
                 </TouchableOpacity>
               </View>
             )}
           />

           <View style={[styles.footer, { borderTopColor: colors.border || '#eee' }]}>
             <View style={styles.totalRow}>
               <Text style={[styles.totalLabel, { color: colors.text, fontSize: 18 + fontSizeModifier }]}>
                 Total:
               </Text>
               <Text style={[styles.totalValue, { color: colors.text, fontSize: 18 + fontSizeModifier }]}>
                 R$ {cartTotal.toFixed(2)}
               </Text>
             </View>

             <TouchableOpacity
               style={[styles.checkoutBtn, { backgroundColor: colors.primary || '#CC0000' }]}
               onPress={handleCheckout}
               disabled={loading}
             >
               {loading ? (
                 <ActivityIndicator color="#FFF" />
               ) : (
                 <Text style={styles.checkoutBtnText}>Finalizar Pedido</Text>
               )}
             </TouchableOpacity>
           </View>
         </>
       )}
     </View>
   );
 }
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontWeight: 'bold', marginBottom: 20 },
  itemRow: { flexDirection: 'row', padding: 15, borderRadius: 8, marginBottom: 10, alignItems: 'center', justifyContent: 'space-between', elevation: 1, borderWidth: 1 },
  itemInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemQuantity: { fontWeight: 'bold', color: '#E11', marginRight: 10 },
  itemName: { flex: 1, fontWeight: '500', marginRight: 5 },
  itemPrice: { marginRight: 15 },
  removeBtn: { backgroundColor: '#FEE', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#FAA' },
  removeBtnText: { color: '#CC0000', fontSize: 12, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 40 },
  footer: { borderTopWidth: 1, paddingTop: 15, marginTop: 10 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  totalLabel: { fontWeight: '500' },
  totalValue: { fontWeight: 'bold' },
  checkoutBtn: { height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  checkoutBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});