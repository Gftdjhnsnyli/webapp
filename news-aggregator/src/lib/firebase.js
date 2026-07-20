// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDJh-06SrrrQT4MtsY7IqwNch_doL5p7Yo",
  authDomain: "newsreader-web.firebaseapp.com",
  projectId: "newsreader-web",
  storageBucket: "newsreader-web.firebasestorage.app",
  messagingSenderId: "408624007305",
  appId: "1:408624007305:web:fef84cb8fbe9577f701e58",
  measurementId: "G-ZRRLZ626MY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export default app;