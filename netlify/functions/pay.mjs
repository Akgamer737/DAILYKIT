import admin from 'firebase-admin';
const PLANS={trial:[1,30],m1:[19,30],m3:[49,90],y1:[169,365],life:[500,0]};
const out=(b,status=200)=>Response.json(b,{status});
const limit=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('timed out')),6000))]);
function account(){const raw=(process.env.FIREBASE_SERVICE_ACCOUNT||'').trim();
for(const t of [raw,raw.replace(/^['"]|['"]$/g,''),Buffer.from(raw,'base64').toString()]){try{const j=JSON.parse(t);if(j.private_key&&j.client_email)return j}catch{}}
const email=process.env.FIREBASE_CLIENT_EMAIL,pk=process.env.FIREBASE_PRIVATE_KEY;
if(email&&pk)return{project_id:'daily-kit-b55bc',client_email:email.trim(),private_key:pk.trim().replace(/^['"]|['"],?$/g,'').replace(/\\n/g,'\n')};
throw Error(raw?`FIREBASE_SERVICE_ACCOUNT is not complete JSON (${raw.length} characters, starts with { : ${raw.startsWith('{')}, ends with } : ${raw.endsWith('}')})`:'No Firebase key variables are visible to the function')}
const keyWorks=()=>limit(admin.credential.cert(account()).getAccessToken());
export function init(){if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(account()),databaseURL:'https://daily-kit-b55bc-default-rtdb.asia-southeast1.firebasedatabase.app'});return admin}
export default async req=>{let step='starting';try{
if(req.method==='GET'){let fb=false;try{fb=!!account()}catch{}let works=false,why='';try{await keyWorks();works=true}catch(e){why=String(e.message).slice(0,150)}return out({gramKeySet:!!process.env.GRAM_API_KEY,firebaseAccountValid:fb,firebaseKeyWorks:works,why})}
if(!process.env.GRAM_API_KEY)return out({error:'GRAM_API_KEY is not set in Netlify'},500);
try{account()}catch(e){return out({error:e.message},500)}
if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(account()),databaseURL:'https://daily-kit-b55bc-default-rtdb.asia-southeast1.firebasedatabase.app'});
step='checking the Firebase key';await keyWorks();
step='checking your sign-in';let me;try{me=await admin.auth().verifyIdToken((req.headers.get('authorization')||'').slice(7))}catch{return out({error:'Please sign in again'},401)}
const body=await req.json(),{plan,order,code}=body,db=admin.database(),key=process.env.GRAM_API_KEY;
const gram=async(path,q)=>(await fetch(`https://gateway.anujbots.in/${path}?`+new URLSearchParams({api_key:key,...q}),{signal:AbortSignal.timeout(8000)})).json();
step='reading the database';
const save=async(amount,extra)=>{const r=await gram('autoqr.php',{amount});if(r.status!=='success')return out({error:'Gram UPI: '+String(r.message||'could not create the QR').slice(0,200)},502);const d=r.data;await limit(db.ref('orders/'+d.order_id).set({uid:me.uid,email:me.email||'',amount:d.amount,status:'PENDING',at:Date.now(),...extra}));return out({order_id:d.order_id,qr_url:d.qr_url,amount:d.amount})};
if(plan==='donate'){const amount=Math.round(+body.amount),name=String(body.name||'').trim().slice(0,30);if(!(amount>=1&&amount<=100000)||!name)return out({error:'Enter your name and an amount of ₹1 or more'},400);return save(amount,{plan,name})}if(plan){if(!Object.hasOwn(PLANS,plan))return out({error:'Unknown plan'},400);
if(plan==='trial'&&(await limit(db.ref(`users/${me.uid}/trial`).get())).val())return out({error:'You have already used the ₹1 offer'},400);
let price=PLANS[plan][0];const c=String(code||'').trim().toUpperCase();
if(c){if(!/^[A-Z0-9]{3,20}$/.test(c))return out({error:'Invalid discount code'},400);const k=(await db.ref('coupons/'+c).get()).val();if(!k||k.used>=k.max||(await db.ref(`users/${me.uid}/codes/${c}`).get()).val())return out({error:'This code is invalid, used up or already used by you'},400);price=Math.round(price*(100-k.percent))/100}
if(price<=0){const t=await db.ref('coupons/'+c).transaction(k=>k&&(k.used<k.max?{...k,used:k.used+1}:undefined));if(!t.committed||!t.snapshot.exists())return out({error:'This code is used up'},400);
await db.ref('users/'+me.uid).transaction(u=>{u=u||{};const days=PLANS[plan][1];u.email=me.email||'';u.codes={...u.codes,[c]:true};if(plan==='trial')u.trial=true;u.until=days?Math.max(Date.now(),u.until||0)+days*864e5:9e12;return u});return out({free:true})}
return save(Math.max(1,price),{plan,...(c&&{code:c})})}
if(!/^[A-Z0-9]+$/.test(order||''))return out({error:'Bad order'},400);
const o=(await limit(db.ref('orders/'+order).get())).val();if(!o||o.uid!==me.uid)return out({error:'Order not found'},404);
if(o.status!=='PENDING')return out({status:o.status});
step='checking the payment with Gram UPI';const status=(await gram('autoverify.php',{order_id:order})).data?.status||'PENDING';
step='activating Premium';if(status==='PAID'&&o.plan==='donate'){await db.ref('donations/'+order).set({uid:me.uid,name:o.name,amount:+o.amount,at:Date.now()})}
else if(status==='PAID'){if(o.code){await db.ref(`coupons/${o.code}/used`).transaction(n=>(n||0)+1);await db.ref(`users/${me.uid}/codes/${o.code}`).set(true)}const days=PLANS[o.plan][1];await db.ref('users/'+me.uid).transaction(u=>{u=u||{};if(u.paid?.[order])return u;u.paid={...u.paid,[order]:true};u.email=o.email;if(o.plan==='trial')u.trial=true;u.until=days?Math.max(Date.now(),u.until||0)+days*864e5:9e12;return u})}
if(status!=='PENDING')await (status==='PAID'?db.ref(`orders/${order}/status`).set(status):db.ref('orders/'+order).remove());
return out({status})}catch(e){const why=String(e.message).replaceAll(process.env.GRAM_API_KEY||'-none-','***').slice(0,160);console.error(step,why);return out({error:`Payment server error while ${step}: ${why}`},500)}};
