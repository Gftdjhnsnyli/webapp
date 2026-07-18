import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyDJh-06SrrrQT4MtsY7IqwNch_doL5p7Yo',
  authDomain: 'newsreader-web.firebaseapp.com',
  projectId: 'newsreader-web',
  storageBucket: 'newsreader-web.firebasestorage.app',
  messagingSenderId: '408624007305',
  appId: '1:408624007305:web:fef84cb8fbe9577f701e58',
  measurementId: 'G-ZRRLZ626MY',
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export default app;
