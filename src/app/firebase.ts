import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC1xW7T3RpPe-HHJDcM1HLb_hfEklUvr6M",
  authDomain: "dineshchess-ab0ee.firebaseapp.com",
  projectId: "dineshchess-ab0ee",
  storageBucket: "dineshchess-ab0ee.firebasestorage.app",
  messagingSenderId: "843150425271",
  appId: "1:843150425271:web:7566e35710b2c22aa9e132",
  measurementId: "G-K832YY5D5M"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
