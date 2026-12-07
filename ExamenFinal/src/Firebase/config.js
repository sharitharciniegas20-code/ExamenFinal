import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDkJFcd17UdAM_8x2DrMyVE2lqdncjk3c8",
  authDomain: "examenfinal-ebaac.firebaseapp.com",
  projectId: "examenfinal-ebaac",
  storageBucket: "examenfinal-ebaac.firebasestorage.app",
  messagingSenderId: "415306900376",
  appId: "1:415306900376:web:29c1c5f29cb389a12e01ed",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);