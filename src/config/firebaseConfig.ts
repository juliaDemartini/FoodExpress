import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// REQUISITO: Substitua pelas credenciais obtidas no seu console do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAPOBVoKbtwVJke6-bIuOIW-iC0MykMuv8",
    authDomain: "foodexpress-a1f6b.firebaseapp.com",
    projectId: "foodexpress-a1f6b",
    storageBucket: "foodexpress-a1f6b.firebasestorage.app",
    messagingSenderId: "402709912542",
    appId: "1:402709912542:web:3ef59e1ab9bc81dc649b4f",
    measurementId: "G-LJLHK47E3W"
  };

// Inicializa o Firebase App
const app = initializeApp(firebaseConfig);

// Inicializa a Autenticação com persistência local para ambiente Mobile (React Native)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Inicializa os serviços de banco de dados e armazenamento de mídia
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };