const slug=location.pathname.split('/').pop().replace('.html','');
const ID={square:['admoloBanner','eyJpdiI6InBFTkRTdHFSSXZ4Q0JFenlPRHo1NHc9PSIsInZhbHVlIjoib1FZNDJtTzUwTmZKa2ZQcWJIZTAyQT09IiwibWFjIjoiMTNhODc3NDQ2ZGRhOWQxMjNlNjk5NTNiNGI1YTY4NGNkYzU1ZWY3ZmZmYTI4MmRiZDhlM2YzM2Q2YTBiNWYxYiIsInRhZyI6IiJ9','300x300'],
thumb:['admoloBanner','eyJpdiI6Im5sb0Z3Nmx0YlRuUVdEek1wYjJMVkE9PSIsInZhbHVlIjoiK0l5RUwveFdjMEtXc3RDQmxPdm9KZz09IiwibWFjIjoiMThkNDYxN2VhOGFmNDBiN2VlZTRmOWYwODNhNWNhOTllYmExMDcwMDhiZTliZDhkYTY2NDEwNTU0ZTEzYzBlYyIsInRhZyI6IiJ9','320x180'],
wide:['admoloBanner','eyJpdiI6Imx6STkzRGNBeXphb2lrVFZnSThFc3c9PSIsInZhbHVlIjoicmhTRGxKcitlbXVUSEZ5MEFnNkc4dz09IiwibWFjIjoiZWY1Mjg2MGYzNzliMWUxMzVmODlkN2ViMTliZDM0MDA5NGZmZDRlMzBjNzEyY2ZjZjE5OWE3NTQ0OGM2ZjM4NCIsInRhZyI6IiJ9','728x90'],
full:['admoloInterstitial','eyJpdiI6IjRRbS9pZnlqUnRmRUpUQThQTWQzQlE9PSIsInZhbHVlIjoiSzFGTmwzaVF4UjA5ZGVDWC9WL2pVZz09IiwibWFjIjoiZDFhMzAxZjY0MjQyMDJlMGFkOTk0NTUyZjVkZjIxZWE1YzU4OGZmZTM0NjhkYzczYjZhNTA2YjFjMGViMzBkYiIsInRhZyI6IiJ9','interstitial']};
const slot=k=>{const[c,p,s]=ID[k],w=document.createElement('aside'),d=document.createElement('div');d.className=c;d.dataset.publisher=p;d.dataset.adsize=s;if(k!=='full'){w.className='ad';w.append('Advertisement')}w.append(d);return w};
const show=()=>{const m=document.querySelector('main'),wide=innerWidth>=760;
if(!slug||slug==='index')document.querySelector('.hero')?.after(slot('thumb'));
else if(document.getElementById('app'))m.append(slot('square'));
m.append(slot(wide?'wide':'thumb'));
try{if(sessionStorage.adDue){delete sessionStorage.adDue;document.body.append(slot('full'))}}catch{}
const s=document.createElement('script');s.className='admoloScript';s.src='https://cdn.admolo.com/ad.js';document.body.append(s)};
if(!['login','pay','success','account','admin','photo-editor','video-editor'].includes(slug))import('./fb.js').then(({A,auth,db,ref,get})=>{const off=A.onAuthStateChanged(auth,async u=>{off();let x=0;try{if(u)x=(await get(ref(db,`users/${u.uid}/until`))).val()}catch{}if(!(x>Date.now()))show()})}).catch(show);
