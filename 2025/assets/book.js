(() => {
  'use strict';
  const data = window.WCC_ENTRIES || [];
  const bookNode = document.querySelector('#book');
  const status = document.querySelector('#load-state');
  const prev = document.querySelector('#prev');
  const next = document.querySelector('#next');
  const counter = document.querySelector('#counter');
  const toc = document.querySelector('#toc');
  const tocToggle = document.querySelector('#toc-toggle');
  const tocClose = document.querySelector('#toc-close');
  const tocList = document.querySelector('#toc-list');
  if (!bookNode || data.length !== 69) {
    status.textContent = 'The book data could not be loaded.';
    return;
  }
  const order = { '1st Place':0, '2nd Place':1, '3rd Place':2, 'Highly Commended':3, 'Accepted':4 };
  const months = {March:3, May:5, July:7, September:9, October:10};
  const sorted = [...data].sort((a,b)=>months[a.month]-months[b.month] || order[a.result]-order[b.result] || a.section.localeCompare(b.section) || a.title.localeCompare(b.title));
  const placed = sorted.filter(e => ['1st Place','2nd Place','3rd Place'].includes(e.result));
  const merit = sorted.filter(e=>e.result==='Highly Commended');
  const accepted = sorted.filter(e=>e.result==='Accepted');
  const esc = s => String(s || '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CSS_CLASS = {'1st Place':'first placed','2nd Place':'second placed','3rd Place':'third placed','Highly Commended':'merit'};
  const meta = e => `${e.month} ${e.year} · ${e.section} · ${e.result}`;
  const img = e => `<img data-src="${esc(e.image)}" data-fallback="${esc(e.fallbackImage)}" data-link="${esc(e.competitionLink)}" alt="${esc(e.title)}" decoding="async" loading="lazy" referrerpolicy="no-referrer">`;
  const entryCard = e => `<div class="entry-card"><div class="photo-area">${img(e)}</div><div class="caption-area"><h3 class="caption-title">${esc(e.title)}</h3><p class="caption-info">${esc(meta(e))}</p></div></div>`;
  const singleCaption = e => `<div class="caption-area"><h3 class="caption-title">${esc(e.title)}</h3><div class="caption-result">${esc(e.result)}</div><p class="caption-info">${esc(meta(e))}</p></div>`;
  const pages = [];
  pages.push({label:'Cover', html:`<section class="page cover" data-density="hard"><div class="cover-wrap"><a class="cover-logo-link" href="https://warrnamboolcameraclub.zenfolio.com/" aria-label="Warrnambool Camera Club website"><img class="cover-logo" src="assets/wcc-logo.png" alt="Warrnambool Camera Club"></a><div class="cover-kicker">Warrnambool Camera Club</div><div class="cover-title-lines"><div class="line main">The John Culver</div><div class="line year">2025 Photographer of the Year</div><div class="line award">Award</div></div><div class="cover-awarded">Awarded to</div><div class="cover-winner">Lyn McConnell</div><div class="cover-bottom">69 photographs · March to October 2025</div></div></section>`});
  for (const e of [...placed,...merit]) {
    const cls=CSS_CLASS[e.result]||'';
    pages.push({label:e.title,html:`<section class="page ${cls}"><div class="inner"><div class="photo-area">${img(e)}</div>${singleCaption(e)}</div></section>`});
  }
  for(let i=0;i<accepted.length;i+=2){
    const pair=accepted.slice(i,i+2);
    pages.push({label:pair.map(e=>e.title).join(' / '),html:`<section class="page pair"><div class="inner">${pair.map(entryCard).join('')}</div></section>`});
  }
  pages.push({label:'Back cover',html:`<section class="page cover back-cover" data-density="hard"><div class="cover-wrap"><a class="cover-logo-link" href="https://warrnamboolcameraclub.zenfolio.com/" aria-label="Warrnambool Camera Club website"><img class="cover-logo" src="assets/wcc-logo.png" alt="Warrnambool Camera Club"></a><div class="cover-title-lines"><div class="line main">The John Culver</div><div class="line year">2025 Photographer of the Year</div><div class="line award">Award</div></div><div class="cover-winner">Lyn McConnell</div><div class="cover-bottom">Warrnambool Camera Club<br>Thank you for viewing Lyn McConnell's 2025 collection.</div><a class="return-button" href="../">Return to Photographer of the Year index →</a></div></section>`});
  pages.forEach(p => bookNode.insertAdjacentHTML('beforeend',p.html));
  const elements=[...bookNode.querySelectorAll('.page')];
  let current=0, flip=null, fallback=false;
  function imageError(image){
    if (image.dataset.fallback && image.src!==image.dataset.fallback && !image.dataset.triedFallback){
      image.dataset.triedFallback='1'; image.src=image.dataset.fallback; return;
    }
    const container=image.closest('.photo-area');
    if (!container) return;
    const link=image.dataset.link;
    container.innerHTML=`<div class="photo-unavailable">MyPhotoClub image currently unavailable.<br>${link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">View the competition results ↗</a>`:''}</div>`;
  }
  function loadNear(pageIndex){
    const lower=Math.max(0,pageIndex-3), upper=Math.min(elements.length,pageIndex+5);
    for(let i=lower;i<upper;i++) elements[i].querySelectorAll('img[data-src]').forEach(image=>{
      if(image.dataset.loaded) return;
      image.dataset.loaded='1';
      image.addEventListener('error',()=>imageError(image));
      image.src=image.dataset.src;
    });
  }
  function update(){
    counter.textContent=current===0?'Cover':current===pages.length-1?'Back cover':`Page ${current} of ${pages.length-2}`;
    prev.disabled=current===0;
    next.disabled=current===pages.length-1;
    loadNear(current);
    const hash=`#page-${current+1}`;
    if (location.hash!==hash) history.replaceState(null,'',hash);
  }
  function goTo(index){
    index=Math.min(Math.max(0,index),pages.length-1);
    if(flip){flip.flip(index);}else if(fallback){
      elements[current].classList.remove('current'); current=index;
      elements[current].classList.add('current'); update();
    }
    toc.hidden=true;tocToggle.setAttribute('aria-expanded','false');
  }
  prev.addEventListener('click',()=>flip?flip.flipPrev():goTo(current-1));
  next.addEventListener('click',()=>flip?flip.flipNext():goTo(current+1));
  tocToggle.addEventListener('click',()=>{toc.hidden=!toc.hidden;tocToggle.setAttribute('aria-expanded',String(!toc.hidden));});
  tocClose.addEventListener('click',()=>{toc.hidden=true;tocToggle.setAttribute('aria-expanded','false');});
  pages.forEach((p,i)=>{
    const button=document.createElement('button');
    button.type='button';button.innerHTML=`<span>${esc(p.label)}</span><small>${i===0?'Cover':i===pages.length-1?'End':i}</small>`;
    button.addEventListener('click',()=>goTo(i));tocList.append(button);
  });
  const hashMatch=location.hash.match(/^#page-(\d+)$/);
  const start=Math.max(0,Math.min(pages.length-1,hashMatch?Number(hashMatch[1])-1:0));
  function fallbackMode(){
    fallback=true;bookNode.classList.add('fallback-mode');current=start;elements[current].classList.add('current');
    status.hidden=true;update();
    let touchX=null;
    bookNode.addEventListener('touchstart',e=>{touchX=e.changedTouches[0]?.screenX??null;},{passive:true});
    bookNode.addEventListener('touchend',e=>{if(touchX===null)return;const dx=(e.changedTouches[0]?.screenX??touchX)-touchX;if(Math.abs(dx)>45)goTo(current+(dx<0?1:-1));touchX=null;},{passive:true});
  }
  try{
    if (!window.St || !window.St.PageFlip) throw new Error('Page-turn library unavailable');
    flip = new window.St.PageFlip(bookNode,{
      width:720,height:509,size:'stretch',minWidth:260,maxWidth:780,minHeight:184,maxHeight:552,
      showCover:true,usePortrait:true,drawShadow:true,maxShadowOpacity:0.36,flippingTime:750,
      autoSize:true,swipeDistance:35,mobileScrollSupport:false,startPage:start
    });
    flip.loadFromHTML(elements);
    flip.on('flip', e=>{current=e.data;update();});
    current=start;status.hidden=true;update();
  }catch(error){console.warn('Flip animation unavailable: showing accessible single-page viewer.',error);fallbackMode();}

  bookNode.addEventListener('click', e=>{
    const link=e.target.closest('a');
    if(link) e.stopPropagation();
  });
  document.addEventListener('keydown',e=>{
    if(!toc.hidden && e.key==='Escape'){toc.hidden=true;tocToggle.setAttribute('aria-expanded','false');return;}
    if(e.target.closest('button,input,textarea'))return;
    if(e.key==='ArrowRight'){e.preventDefault();next.click();}
    if(e.key==='ArrowLeft'){e.preventDefault();prev.click();}
  });
})();
