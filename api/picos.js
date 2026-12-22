const crypto=require('node:crypto'),m=require('../lib/model'),db=require('../lib/db');
const equal=(a,b)=>{let x=Buffer.from(m.hash(a)),y=Buffer.from(m.hash(b));return crypto.timingSafeEqual(x,y)};
const sign=s=>crypto.createHmac('sha256',process.env.PICOS_SESSION_SECRET).update(s).digest('base64url');
function requireAuth(req){let secret=process.env.PICOS_SESSION_SECRET;if(!secret||secret.length<32)throw m.error('Acesso administrativo não configurado.',503);let raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('picos_admin='))?.slice(12)||'';let [stamp,nonce,sig]=raw.split('.');if(!stamp||!nonce||!sig||Number(stamp)<Date.now()||!equal(sig,sign(stamp+'.'+nonce)))throw m.error('Entre no painel administrativo.',401)}
function ip(req){return m.hash(String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0])}
function originCheck(req){if(req.method==='POST'&&req.headers.origin){let o=new URL(req.headers.origin);if(o.host!==req.headers.host)throw m.error('Origem não autorizada.',403)}}
function bodyOf(req){let b=req.body;if(typeof b==='string')try{b=JSON.parse(b)}catch{throw m.error('JSON inválido.')}if(!b||typeof b!=='object'||Array.isArray(b)||JSON.stringify(b).length>150000)throw m.error('Requisição inválida.');return b}
function grant(res){let base=(Date.now()+8*3600000)+'.'+m.token();res.setHeader('Set-Cookie','picos_admin='+base+'.'+sign(base)+'; Path=/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict')}
function checkAccess(r,b){if(!b.token||!equal(m.hash(b.token),r.tokenHash))throw m.error('Solicitação não encontrada.',404)}
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');try{originCheck(req);let op=String(req.query?.op||'');if(req.method==='GET'&&op==='catalog'){try{return res.json({...m.publicCatalog(await db.catalog()),ready:true})}catch(e){if(e.status===503)return res.json({...m.publicCatalog(m.initial()),ready:false});throw e}}if(req.method!=='POST')throw m.error('Método não permitido.',405);let b=bodyOf(req);
if(op==='create'){await db.limit('create:'+ip(req),10,3600);if(b.website)throw m.error('Solicitação inválida.');let {record,secret}=m.createRequest(b,await db.catalog());await db.create(record);return res.status(201).json({id:record.id,token:secret,request:m.publicRequest(record)})}
if(op==='status'||op==='choose'){await db.limit('public:'+ip(req),100,900);let r=await db.get(m.clean(b.id,50));checkAccess(r,b);if(op==='choose')r=await db.update(r,m.choose(r,b.itemId,b.optionId));return res.json(m.publicRequest(r))}
if(op==='login'){let p=process.env.PICOS_ADMIN_PASSWORD,s=process.env.PICOS_SESSION_SECRET;if(!p||p.length<12||!s||s.length<32)throw m.error('Acesso administrativo não configurado.',503);await db.limit('login:'+ip(req),8,900);if(!equal(b.password,p))throw m.error('Senha incorreta.',401);grant(res);return res.json({ok:true})}
if(op==='logout'){res.setHeader('Set-Cookie','picos_admin=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict');return res.json({ok:true})}
requireAuth(req);
if(op==='admin-catalog')return res.json(await db.catalog());
if(op==='save-catalog'){let c=await db.catalog();if(b.revision!==c.revision)throw m.error('Catálogo desatualizado. Recarregue.',409);let n=m.normalizeCatalog(b,c);await db.saveCatalog(n,c.revision);return res.json(n)}
if(op==='admin-list')return res.json(await db.list(Math.max(0,Math.min(1000,Number(b.page)||0))));
if(op==='admin-get')return res.json(await db.get(m.clean(b.id,50)));
if(op==='admin-item'||op==='admin-payment'){let r=await db.get(m.clean(b.id,50));if(b.revision!==r.revision)throw m.error('Solicitação desatualizada. Recarregue.',409);return res.json(await db.update(r,op==='admin-item'?m.adminItem(r,b):m.setPayment(r,b)))}
if(op==='admin-link'){let r=await db.get(m.clean(b.id,50));let t=m.token();await db.update(r,{...r,tokenHash:m.hash(t)});return res.json({token:t,id:r.id})}
throw m.error('Rota não encontrada.',404);
}catch(e){let status=e.status||500;return res.status(status).json({error:e.status?e.message:'Falha interna. Tente novamente.'})}};
