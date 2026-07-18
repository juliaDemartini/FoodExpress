import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert } from 'react-native';
import { auth } from '../config/firebaseConfig';
import { signOut, deleteUser } from 'firebase/auth';
import { useTheme } from '../context/ThemeContext';
import { FontAwesome } from '@expo/vector-icons';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ProfileModal({ visible, onClose }: ProfileModalProps) {
  const user = auth.currentUser;
  const { colors, fontSizeModifier } = useTheme();

  // 🚪 FUNÇÃO ASSÍNCRONA DE LOGOUT (SAIR)
  const handleLogout = async () => {
    try {
      onClose();
      await signOut(auth);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível deslogar da conta.');
    }
  };

  // 🗑️ FUNÇÃO ASSÍNCRONA DE EXCLUSÃO DE CONTA
  const handleDeletarConta = () => {
    if (!user) return;

    Alert.alert(
      'Excluir Conta 🚨',
      'Tem certeza absoluta que deseja apagar o seu perfil? Todos os seus data serão removidos permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir permanentemente',
          style: 'destructive',
          onPress: async () => {
            try {
              onClose();
              await deleteUser(user);
              Alert.alert('Conta Excluída', 'O seu usuário foi removido com sucesso.');
            } catch (error) {
              Alert.alert(
                'Ação Bloqueada',
                'Por segurança, você precisa ter feito um login recente para poder excluir a conta. Faça o logout, entre novamente no sistema e tente deletar.'
              );
            }
          }
        }
      ]
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>

          <FontAwesome name="user-circle" size={65} color={colors.primary} style={{ marginBottom: 15 }} />

          <Text style={[styles.modalTitle, { color: colors.text, fontSize: 18 + fontSizeModifier }]}>
            Minha Conta
          </Text>

          <Text style={[styles.modalEmail, { color: colors.subText, fontSize: 14 + fontSizeModifier }]}>
            📧 {user ? user.email : 'usuario@foodexpress.com'}
          </Text>

          <View style={styles.modalDivider} />

          {/* Botão Sair */}
          <TouchableOpacity style={[styles.modalOptionBtn, { backgroundColor: '#333' }]} onPress={handleLogout}>
            <Text style={[styles.modalOptionText, { color: '#FFF', fontSize: 15 + fontSizeModifier }]}>
              🚪 Sair da Conta
            </Text>
          </TouchableOpacity>

          {/* Botão Excluir Conta - Correção Cirúrgica Feita Aqui */}
          <TouchableOpacity style={[styles.modalOptionBtn, { backgroundColor: '#CC0000' }]} onPress={handleDeletarConta}>
            <Text style={[styles.modalOptionText, { color: '#FFF', fontSize: 15 + fontSizeModifier, fontWeight: 'bold' }]}>
              🗑️ Excluir Minha Conta
            </Text>
          </TouchableOpacity>

          {/* Botão Fechar */}
          <TouchableOpacity onPress={onClose} style={styles.closeModalBtn}>
            <Text style={[styles.closeModalText, { color: colors.subText, fontSize: 14 + fontSizeModifier }]}>
              Fechar
            </Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', borderRadius: 15, padding: 25, alignItems: 'center', elevation: 5 },
  modalTitle: { fontWeight: 'bold' },
  modalEmail: { marginBottom: 15, marginTop: 5 },
  modalDivider: { width: '100%', height: 1, backgroundColor: 'rgba(150,150,150,0.2)', marginBottom: 20 },
  modalOptionBtn: { width: '100%', height: 46, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  modalOptionText: { fontWeight: '600' },
  closeModalBtn: { marginTop: 10, padding: 10 },
  closeModalText: { fontWeight: 'bold' }
});