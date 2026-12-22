(function(){
  const menu=document.getElementById('pageMenu'), nav=document.getElementById('nav');
  if(menu&&nav){
    const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
    menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
    nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  }
  const langs=typeof pageTranslations!=='undefined'?pageTranslations[document.body.dataset.page]:null;
  const selector=document.getElementById('pageLanguage');
  if(langs&&selector){
    function translate(lang){
      const dictionary=langs[lang]||langs.pt;
      document.documentElement.lang=({pt:'pt-BR',en:'en',es:'es'})[lang]||'pt-BR';
      document.querySelectorAll('[data-i18n]').forEach(el=>{
        const value=dictionary[el.dataset.i18n];
        if(typeof value==='string')el.innerHTML=value;
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
        const value=dictionary[el.dataset.i18nPlaceholder];if(value)el.placeholder=value;
      });
    }
    selector.addEventListener('change',()=>translate(selector.value));
    translate('pt');
  }
  const interest=document.getElementById('interestForm');
  if(interest)interest.addEventListener('submit',e=>{
    e.preventDefault();const d=new FormData(interest);
    const message='Olá, Picos de Noronha! Gostaria de planejar minha viagem.\nNome: '+d.get('nome')+'\nE-mail: '+d.get('email')+'\nAtividade: '+d.get('atividade')+'\nMensagem: '+d.get('mensagem');
    window.location.href='https://wa.me/5581991654517?text='+encodeURIComponent(message);
  });
  const contact=document.getElementById('contactForm');
  if(contact)contact.addEventListener('submit',e=>{
    e.preventDefault();const d=new FormData(contact);
    const body='Nome: '+d.get('nome')+'\nTelefone: '+d.get('telefone')+'\nE-mail: '+d.get('email')+'\n\n'+d.get('mensagem');
    window.location.href='mailto:picosdenoronha@hotmail.com?subject='+encodeURIComponent(d.get('assunto'))+'&body='+encodeURIComponent(body);
  });
  const gallery=document.getElementById('galleryDialog');
  if(!gallery)return;
  const tiles=Array.from(document.querySelectorAll('.gallery-tile')),media=document.getElementById('galleryMedia'),count=document.getElementById('galleryCount');
  let current=0,visible=tiles;
  function show(i){
    if(!visible.length)return;
    current=(i+visible.length)%visible.length;
    const tile=visible[current], caption=tile.querySelector('.gallery-caption').firstChild.textContent.trim();
    document.getElementById('galleryTitle').textContent=caption;
    document.getElementById('galleryPosition').textContent=(current+1)+' / '+visible.length;
    const node=document.createElement(tile.dataset.type==='video'?'video':'img');
    node.src=tile.dataset.src;
    if(node.tagName==='VIDEO'){node.controls=true;node.playsInline=true;node.preload='metadata'}
    else node.alt=caption;
    media.replaceChildren(node);
    if(!gallery.open)gallery.showModal();
  }
  tiles.forEach(tile=>tile.addEventListener('click',()=>show(visible.indexOf(tile))));
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
    const type=button.dataset.filter;
    visible=tiles.filter(tile=>type==='all'||tile.dataset.type===type);
    tiles.forEach(tile=>{tile.hidden=!visible.includes(tile)});
    document.querySelectorAll('[data-filter]').forEach(b=>{const chosen=b===button;b.classList.toggle('active',chosen);b.setAttribute('aria-pressed',String(chosen))});
    count.textContent=visible.length+' registros';
  }));
  document.getElementById('galleryClose').onclick=()=>gallery.close();
  document.getElementById('galleryPrev').onclick=()=>show(current-1);
  document.getElementById('galleryNext').onclick=()=>show(current+1);
  gallery.addEventListener('close',()=>media.replaceChildren());
  gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
  gallery.addEventListener('keydown',e=>{if(e.target.tagName==='VIDEO')return;if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});
})();
