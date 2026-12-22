// The story and the phone share the same local simulation. No call starts on load.
(()=>{
 const story=$('letters'), frame=$('frame'), back=$('back-letter');
 const simple=new URLSearchParams(location.search).get('phone')==='1';
 if(english){back.textContent='About Xiaoman';document.title='Xiaoman · A call for my future self · AnimaFoundry'}
 let lastLink;
 function showPhone(command){
  story.hidden=true;frame.hidden=false;
  if(command)window.scrollTo(0,0);
  // The large-portrait entry is a choice of partner, never a call or a mic request.
  if(command==='phone'){disable();dispatch('select-peer')}
  else if(command==='tone'){dispatch('peer');dispatch('sound')}
  else if(command)dispatch(command);
  if(command&&!dialog.open){$('name').tabIndex=-1;$('name').focus({preventScroll:true})}
 }
 story.addEventListener('click',e=>{
  const button=e.target.closest('button[data-try]');
  if(!button)return;
  lastLink=button;showPhone(button.dataset.try);
 });
 back.addEventListener('click',()=>{
  leave();frame.hidden=true;story.hidden=false;
  if(simple)history.replaceState(null,'',location.pathname+'?lang='+(english?'en':'zh'));
  if(lastLink){lastLink.focus({preventScroll:true});lastLink.scrollIntoView({block:'center'})}
  else window.scrollTo(0,0);
 });
 if(simple)showPhone();
})();
