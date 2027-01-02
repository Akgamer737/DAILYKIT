import {init} from './pay.mjs';
export default async req=>{try{const admin=init(),db=admin.database(),val=async p=>(await db.ref(p).get()).val()||{};
if(req.method==='GET'){const m={};for(const d of Object.values(await val('donations'))){const x=m[d.uid]||={sum:0,last:0};x.sum+=d.amount;if(d.at>x.last){x.last=d.at;x.name=d.name}}
return Response.json(Object.values(m).sort((a,b)=>b.sum-a.sum).slice(0,30).map(x=>({name:x.name,last:x.last})))}
const b=await req.json();
if(b.use){if(/^[a-z0-9-]{2,40}$/.test(b.use))await db.ref(`usageDaily/${new Date().toISOString().slice(0,10)}/${b.use}/${b.pro===true?'pro':'free'}`).transaction(n=>(n||0)+1);return Response.json({})}
const me=await admin.auth().verifyIdToken((req.headers.get('authorization')||'').slice(7));
if((await db.ref('admins/'+me.uid).get()).val()!==true)return Response.json({error:'Not an admin. Your user ID: '+me.uid},{status:403});
if(b.action==='coupon'){const c=String(b.code).toUpperCase(),p=+b.percent,max=+b.max;if(!/^[A-Z0-9]{3,20}$/.test(c)||!(p>0&&p<=100)||!(max>=1))throw Error('Check the code, percent and use limit');await db.ref('coupons/'+c).set({percent:p,max,used:0})}
if(b.action==='dropCoupon'&&/^[A-Z0-9]{3,20}$/.test(b.code))await db.ref('coupons/'+b.code).remove();
let note='';
for(const[k,o]of Object.entries(await val('orders')))if(o.status!=='PAID'&&o.at<Date.now()-864e5)await db.ref('orders/'+k).remove();
if(b.action==='purge'){let ids=[];
if(b.what==='donations'){if(!(+b.below>0))throw Error('Enter an amount');ids=Object.entries(await val('donations')).filter(([,d])=>d.amount<+b.below).map(([k])=>'donations/'+k)}
if(b.what==='orders')ids=Object.entries(await val('orders')).filter(([,o])=>o.at<Date.now()-30*864e5).map(([k])=>'orders/'+k);
if(b.what==='usage'){if(!(+b.days>=1))throw Error('Enter the number of days');const cut=new Date(Date.now()-b.days*864e5).toISOString().slice(0,10);ids=Object.keys(await val('usageDaily')).filter(d=>d<cut).map(d=>'usageDaily/'+d)}
if(b.what==='users'){const users=await val('users'),admins=await val('admins'),old=[];let next;do{const r=await admin.auth().listUsers(1000,next);for(const u of r.users){const seen=Date.parse(u.metadata.lastRefreshTime||u.metadata.lastSignInTime||u.metadata.creationTime);if(seen<Date.now()-60*864e5&&!admins[u.uid]&&!(users[u.uid]?.until>Date.now()))old.push(u.uid)}next=r.pageToken}while(next);
ids=old.slice(0,1000);if(b.confirm&&ids.length){await admin.auth().deleteUsers(ids);await db.ref().update(Object.fromEntries(ids.map(i=>['users/'+i,null])))}}
else if(b.confirm&&ids.length)await db.ref().update(Object.fromEntries(ids.map(i=>[i,null])));
note=`${ids.length} record(s) ${b.confirm?'deleted':'would be deleted'}`;if(!b.confirm)return Response.json({note,count:ids.length})}
const [users,orders,donations,coupons,usage]=await Promise.all(['users','orders','donations','coupons','usageDaily'].map(val));
return Response.json({note,users,orders,donations,coupons,usage})
}catch(e){return Response.json({error:String(e.message).slice(0,160)},{status:500})}};
