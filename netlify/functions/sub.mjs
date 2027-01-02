export default async req=>{
const d=(new URL(req.url).searchParams.get('domain')||'').toLowerCase();
if(!/^([a-z0-9-]{1,63}\.)+[a-z]{2,}$/.test(d)||d.length>200)return Response.json({error:'Enter a valid domain'},{status:400});
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(4500)});if(!r.ok)throw Error(r.status);return r.json()};
const sources=[async()=>(await get(`https://api.certspotter.com/v1/issuances?domain=${d}&include_subdomains=true&expand=dns_names`)).flatMap(x=>x.dns_names),
async()=>(await get(`https://crt.sh/?q=${encodeURIComponent('%.'+d)}&output=json`)).flatMap(x=>x.name_value.split('\n'))];
const results=await Promise.allSettled(sources.map(f=>f()));
if(results.every(r=>r.status==='rejected'))return Response.json({error:'The certificate services did not answer. Try again shortly.'},{status:502});
const names=[...new Set(results.flatMap(r=>r.value||[]).map(n=>n.toLowerCase().replace(/^\*\./,'')).filter(n=>n.endsWith('.'+d)))].sort();
return Response.json({domain:d,names:names.slice(0,500)})};
