/* Split-style background submit, with confirmed server receipt. */
(() => {
  const capabilities = new Map();
  function supportsInline(url){
    if (capabilities.has(url)) return capabilities.get(url);
    const probe = new URL(url);
    probe.searchParams.set('view','form-status');
    const pending = fetch(probe,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)})
      .then(async r=>{
        if(!r.ok)throw Error('Form service unavailable');
        const reply=await r.json();if(reply?.inlineForms===true)return true;
        if(reply?.ok===false){capabilities.delete(url);return false;}
        throw Error('Unrecognized form service');
      }).catch(e=>{capabilities.delete(url);throw e;});
    capabilities.set(url,pending);return pending;
  }
  window.DOCSFormSubmit=async (form,url)=>{
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))throw Error('Unrecognized form service');
    if(!await supportsInline(url))return null;
    const data=new URLSearchParams(new FormData(form));
    data.set('format','json');
    const response=await fetch(url,{method:'POST',body:data,credentials:'omit',signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw Error('No confirmed response');
    const reply=await response.json();
    if(typeof reply?.ok!=='boolean')throw Error('No confirmed response');
    return reply;
  };
})();
/* Shared DOCS feedback UI, adapted from the Nomen Beta feedback dialog. */
(() => {
  "use strict";
  const script = document.currentScript;
  const config = script?.dataset || {};
  const page = config.feedbackPage || 'DOCS';
  const possibleEndpoint = config.feedbackEndpoint || "https://script.google.com/macros/s/AKfycby7dR0O_fS3tmUy86hMcvxHWIeFP2kgNUwwFoFyzPxZdvcuHBc_eBWi4_Vci7BgSi3U/exec";
  const endpoint = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(possibleEndpoint) ? possibleEndpoint : '';
  const mount = () => {
    if (document.getElementById('nomenFeedbackDialog')) return;
    if (typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
    const dock = document.createElement('footer');
    dock.className = 'nomen-feedback-dock';
    dock.setAttribute('aria-label','Feedback');
    dock.innerHTML = '<button type="button" id="nomenFeedbackLaunch" aria-haspopup="dialog" aria-controls="nomenFeedbackDialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.7-3.2A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11.5h7m-7 3h4"/></svg>Feedback</button>';
    const target = config.feedbackDock === 'app' ? document.querySelector('.app') : null;
    (target || document.body).append(dock);
    const launch = dock.querySelector('button');
    const dialog = document.createElement('dialog');
    dialog.id = 'nomenFeedbackDialog';
    dialog.setAttribute('aria-labelledby','nomenFeedbackTitle');
    dialog.innerHTML = `
      <div class="nf-head"><div><span class="nf-preview"></span><h2 id="nomenFeedbackTitle"></h2></div><button class="nf-close" type="button" aria-label="Close feedback" autofocus>×</button></div>
      <p class="nf-context" id="nomenFeedbackContext"></p>
      <form id="nomenFeedbackForm" method="dialog">
        <input type="hidden" name="kind" value="feedback">
        <input type="hidden" name="page" value="">
        <label for="nomenFeedbackCategory">What is it about?</label>
        <select id="nomenFeedbackCategory" name="category"><option value="idea">An idea</option><option value="bug">Something isn’t working</option><option value="vocabulary">Vocabulary or grammar</option><option value="other">Something else</option></select>
        <label for="nomenFeedbackMessage">Your feedback</label>
        <textarea id="nomenFeedbackMessage" name="message" rows="3" maxlength="1500" aria-describedby="nomenFeedbackContext" required></textarea>
        <div class="nf-trap" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="nf-actions"><button type="submit">Save draft</button><button type="button" class="nf-save" hidden>Save draft</button><button type="button" class="nf-clear" hidden>Clear draft</button></div>
        <p class="nf-status" role="status"></p>
      </form>`;
    document.body.append(dialog);
    const header = dialog.querySelector('.nf-preview');
    const title = dialog.querySelector('h2');
    const context = dialog.querySelector('.nf-context');
    header.textContent = page + (config.feedbackPreview === 'true' ? ' · Preview' : '');
    title.textContent = 'Help improve ' + page;
    const form = dialog.querySelector('form');
    const category = form.elements.category;
    const message = form.elements.message;
    const status = form.querySelector('.nf-status');
    const clear = form.querySelector('.nf-clear');
    const save = form.querySelector('.nf-save');
    message.placeholder = 'What would make ' + page + ' better for you?';
    form.elements.page.value = location.pathname;
    const key = config.feedbackLegacyDraft === 'nomen-beta' ? 'docs.nomen.beta.feedbackDraft.v1' : 'docs.feedback.draft.v1:' + location.pathname.replace(/(?:index\.html)?$/, '');
    if (endpoint) {
      form.method = 'post'; form.action = endpoint;
      form.querySelector('[type=submit]').textContent = 'Send feedback';
      save.hidden = false;
      context.textContent = 'Your message will be sent to DOCS. Please don’t include personal information or passwords.';
    } else {
      context.textContent = 'Drafts stay in this browser. This form does not send feedback yet.';
    }
    try {
      const draft = JSON.parse(localStorage.getItem(key) || 'null');
      if (draft && typeof draft.message === 'string' && draft.message.trim()) {
        message.value = draft.message.slice(0,message.maxLength);
        if ([...category.options].some(option => option.value === draft.category)) category.value = draft.category;
        clear.hidden = false;
      }
    } catch {}
    launch.addEventListener('click',() => {
      launch.classList.remove('nomen-feedback-nudge');
      status.textContent = '';
      dialog.showModal();
    });
    dialog.querySelector('.nf-close').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close',() => launch.focus({preventScroll:true}));
    message.addEventListener('input',() => message.setCustomValidity(''));
    function valid() {
      if (message.value.trim()) return true;
      message.setCustomValidity(endpoint ? 'Enter feedback before sending.' : 'Enter feedback before saving.');
      message.reportValidity();
      return false;
    }
    function saveDraft(showMessage = true) {
      if (!valid()) return;
      try {
        localStorage.setItem(key, JSON.stringify({category:category.value,message:message.value.trim()}));
        clear.hidden = false;
        if (showMessage) status.textContent = 'Draft saved in this browser.';
      } catch {
        if (showMessage) status.textContent = 'This browser couldn’t save your draft. Copy it before leaving.';
      }
    }
    const submit=form.querySelector('[type=submit]');
    form.addEventListener('submit',async event => {
      event.preventDefault();
      if(submit.disabled||!valid())return;
      if(!endpoint){saveDraft();return;}
      saveDraft(false);
      submit.disabled=true;status.textContent='Sending feedback…';
      try{
        const reply=await window.DOCSFormSubmit(form,endpoint);
        if(reply===null){
          status.textContent='Opening the feedback confirmation…';
          HTMLFormElement.prototype.submit.call(form);
          return;
        }
        if(!reply.ok){
          status.textContent=reply.code==='invalid_feedback'?'Check your category and message, then try again.':'Your feedback wasn’t saved. Please try again.';
          return;
        }
        form.reset();clear.hidden=true;
        try{localStorage.removeItem(key);}catch{}
        status.textContent='Thanks. Your feedback was saved.';
      }catch{status.textContent='We couldn’t confirm that your feedback was saved. Your draft is still here.';}
      finally{submit.disabled=false;}
    });
    save.addEventListener('click',() => saveDraft());
    clear.addEventListener('click',() => {
      try {
        localStorage.removeItem(key);
        category.selectedIndex = 0;
        message.value = '';
        form.elements.website.value = '';
        message.setCustomValidity('');
        clear.hidden = true;
        message.focus();
        status.textContent = 'Draft cleared.';
      } catch { status.textContent = 'This browser couldn’t clear the saved draft.'; }
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function nudge() {
      if (!motion.matches && !document.hidden && !dialog.open && !document.querySelector('dialog[open]') && !launch.matches(':hover,:focus-visible')) launch.classList.add('nomen-feedback-nudge');
    }
    launch.addEventListener('animationend',() => launch.classList.remove('nomen-feedback-nudge'));
    setTimeout(nudge,12000);
    setInterval(nudge,55000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();

