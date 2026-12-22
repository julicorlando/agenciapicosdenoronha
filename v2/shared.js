const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null?'A consultar':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const fmt=d=>d?d.split('-').reverse().join('/'):'A combinar';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Recife',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const wa=(phone,text)=>'https://wa.me/'+phone+'?text='+encodeURIComponent(text);
const url=(x)=>/^(https:\/\/|\/assets\/)/.test(String(x))?String(x):'/assets/logo.png';
const image=(x,alt='',cls='')=>'<img class="'+cls+'" src="'+esc(url(x))+'" alt="'+esc(alt)+'" loading="lazy">';
async function api(op,data){let r=await fetch('/api/picos?op='+encodeURIComponent(op),data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});let json=await r.json().catch(()=>({error:'Serviço indisponível.'}));if(!r.ok)throw Error(json.error||'Serviço indisponível.');return json}
function toast(s){let t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',4500)}
function openModal(html,wide=true){$('modal').classList.toggle('admin-wide',wide);$('modalBody').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function closeModal(){$('modal').close()}
if($('close'))$('close').onclick=closeModal;
function field(label,id,value='',type='text',extra=''){return '<label>'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>'}
function textarea(label,id,value=''){return '<label>'+esc(label)+'<textarea id="'+id+'">'+esc(value)+'</textarea></label>'}
function select(label,id,arr,cur){return '<label>'+esc(label)+'<select id="'+id+'">'+arr.map(v=>{let [key,text]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(key)+'" '+(String(key)===String(cur)?'selected':'')+'>'+esc(text)+'</option>'}).join('')+'</select></label>'}
const val=id=>$(id).value.trim(),nval=id=>$(id).value===''?null:Number($(id).value);
const attr=x=>esc(JSON.stringify(String(x)));
function secureLink(id,token){return location.origin+'/acompanhar/#'+encodeURIComponent(id)+'.'+encodeURIComponent(token)}
