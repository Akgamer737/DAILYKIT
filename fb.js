import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import * as A from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getDatabase} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';
export {ref,get,set,onValue} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js';
const app=initializeApp({apiKey:'AIzaSyAuS0Z_za444tFgIy6cT3yPQsGGGNv44E0',authDomain:'daily-kit-b55bc.firebaseapp.com',projectId:'daily-kit-b55bc',appId:'1:592275595894:web:5a5baf19444978c670b557',databaseURL:'https://daily-kit-b55bc-default-rtdb.asia-southeast1.firebasedatabase.app'});
export {A};export const auth=A.getAuth(app),db=getDatabase(app);
