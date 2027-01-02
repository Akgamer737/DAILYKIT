import {A,auth} from './fb.js';
const a=document.getElementById('acct');
A.onAuthStateChanged(auth,u=>{if(!a)return;a.className=u?'ava':'';a.href=u?'account.html':'login.html';a.textContent=u?(u.email||'U')[0].toUpperCase():'Sign in';a.title=u?u.email:'Sign in'});
