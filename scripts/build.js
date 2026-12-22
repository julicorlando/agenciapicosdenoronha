const fs=require('node:fs'),path=require('node:path');
const out='public-static';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const file of ['index.html','assets','v2','admin','acompanhar','privacidade','contato','galeria','top10','politica-cancelamento']){
  if(fs.existsSync(file))fs.cpSync(file,path.join(out,file),{recursive:true});
}
console.log('Static site copied to '+out);
