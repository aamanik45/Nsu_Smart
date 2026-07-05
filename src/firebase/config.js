import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBzgjitfrp5qMvcn-uMNohV6ZESs0E3HmQ",
    authDomain: "nsu-smart.firebaseapp.com",
    projectId: "nsu-smart",
    storageBucket: "nsu-smart.firebasestorage.app",
    messagingSenderId: "324246466679",
    appId: "1:324246466679:web:bdf521d8e5622cca58d672",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);