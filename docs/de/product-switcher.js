(() => {
  const products=[
    ['home','Home','⌂','German Learning Resources','/docs/view?id=de.siic.shared'],
    ['nomen','Nomen','N','German nouns','/docs/de/nomen/'],
    ['nomen-beta','Nomen','N','Try new features','/docs/de/beta/nomen/'],
    ['verben','Verben','V','German verbs','/docs/de/verben/'],
    ['praepositionen','Präpositionen','P','Build a German phrase','/docs/de/praepositionen/']
  ];
  for(const root of document.querySelectorAll('details[data-product-switcher]')){
    const summary=root.querySelector(':scope > summary');
    const panel=root.querySelector(':scope > nav');
    if(!summary||!panel)continue;

    // Populate pages that provide only a basic static fallback.
    if(!panel.querySelector('.docs-switch-icon')){
      const make=(tag,classes,value)=>{
        const item=document.createElement(tag);
        if(classes)item.className=classes;
        if(value)item.textContent=value;
        return item;
      };
      const rows=products.map(([id,name,glyph,hint,path])=>{
        const a=make('a');a.href=path;
        const beta=id==='nomen-beta',active=root.dataset.productSwitcher===id;
        if(active)a.setAttribute('aria-current','page');
        const icon=make('span','docs-switch-icon'+(beta?' is-beta':''),glyph);
        icon.setAttribute('aria-hidden','true');
        const copy=make('span'),title=make('strong','',name);
        if(beta)title.append(' ',make('span','docs-switch-beta','Beta'));
        copy.append(title,make('small','',hint));
        const arrow=make('span','docs-switch-action',active?'✓':'↗');
        arrow.setAttribute('aria-hidden','true');
        a.append(icon,copy,arrow);
        return a;
      });
      panel.replaceChildren(make('p','','Switch product'),...rows);
    }
    const popover=typeof panel.showPopover==='function';
    if(popover)panel.setAttribute('popover','manual');
    panel.setAttribute('data-positioned','');
    const place=()=>{
      if(!root.open||!summary.getClientRects().length)return;
      const a=summary.getBoundingClientRect();
      const width=document.documentElement.clientWidth,height=document.documentElement.clientHeight;
      const gutter=8,gap=6,below=Math.max(0,height-a.bottom-gap-gutter),above=Math.max(0,a.top-gap-gutter);
      const natural=panel.scrollHeight+2;
      const up=natural>below&&above>below;
      panel.style.maxHeight=Math.min(Math.max(0,height-gutter*2),up?above:below)+'px';
      const b=panel.getBoundingClientRect();
      const left=Math.max(gutter,Math.min(a.left,width-b.width-gutter));
      panel.style.setProperty('--ps-x',left+'px');
      panel.style.setProperty('--ps-y',(up?Math.max(gutter,a.top-gap-b.height):a.bottom+gap)+'px');
    };
    const sync=()=>{
      if(popover){
        const shown=panel.matches(':popover-open');
        if(root.open&&!shown)panel.showPopover();
        else if(!root.open&&shown)panel.hidePopover();
      }
      if(root.open)place();
    };
    const close=(focus=false)=>{root.open=false;sync();if(focus)summary.focus();};
    root.addEventListener('toggle',sync);
    let frame;
    const queue=()=>{if(root.open){cancelAnimationFrame(frame);frame=requestAnimationFrame(place);}};
    addEventListener('resize',queue,{passive:true});
    addEventListener('scroll',queue,{capture:true,passive:true});
    document.addEventListener('click',event=>{if(root.open&&!root.contains(event.target))close();});
    document.addEventListener('focusin',event=>{if(root.open&&!root.contains(event.target))close();});
    root.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&root.open){event.preventDefault();event.stopPropagation();close(true);return;}
      if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
      if((event.key==='Home'||event.key==='End')&&!root.open)return;
      event.preventDefault();
      const links=Array.from(panel.querySelectorAll('a[href]'));
      if(!links.length)return;
      if(!root.open){root.open=true;sync();}
      const active=links.indexOf(document.activeElement);
      const next=event.key==='Home'?0:event.key==='End'?links.length-1:
        active<0?(event.key==='ArrowDown'?0:links.length-1):
        (active+(event.key==='ArrowDown'?1:-1)+links.length)%links.length;
      links[next].focus();
    },true);
    sync();
  }
})();
