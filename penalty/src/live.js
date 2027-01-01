// TikTok LIVE chat through Euler Stream. The key is typed in the settings and stays on this phone:
// it is only sent to Euler Stream to open the connection. Same saved entries as the other games.
const get=k=>{try{return JSON.parse(localStorage.getItem('foot-'+k))||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem('foot-'+k,JSON.stringify(v))}catch{}};
const STOP={4400:'Pseudo ou réglage refusé.',4401:'Clé refusée. Vérifie ta clé Euler Stream.',4403:'Ta clé ne permet pas cette connexion.',4423:'Ce live est restreint, le chat n\'est pas lisible.',4429:'Trop de connexions avec cette clé.'};
// one TikTok event -> {type:'chat'|'gift'|'follow', id, name, follower, text, count} or null
export function read(type,d){
  const u=d?.user,id=String(u?.uniqueId||u?.userId||u?.idStr||u?.displayId||'').toLowerCase().slice(0,60),name=String(u?.nickname||u?.uniqueId||u?.displayId||'');if(!id||!name)return null;
  const o={id,name,follower:!!(d.userIdentity?.isFollowerOfAnchor||d.userIdentity?.isMutualFollowingWithAnchor||d.userIdentity?.isSubscriberOfAnchor||d.userIdentity?.isAnchor||+u.followInfo?.followStatus>0)};
  if(type==='WebcastChatMessage')return{...o,type:'chat',text:String(d.comment||'').normalize('NFKC').trim()};
  if(type==='WebcastSocialMessage')return/follow/i.test(JSON.stringify(d.common?.displayText||''))||+d.action===1?{...o,type:'follow'}:null;
  // a series of roses sends one event per rose, only the last one counts
  if(type==='WebcastGiftMessage')return d.giftDetails?.giftType===1&&!d.repeatEnd?null:{...o,type:'gift',count:Math.max(1,Math.min(99,+d.repeatCount||1))};
  return null;
}
export function setup({uid,key,button,state},onEvent,onLive){
  let ws=null,want=false,tries=0,timer=0,live=false,heard=0,left=0;const say=s=>{state.textContent=s},set=v=>{if(v!==live)onLive(live=v)};
  uid.value=get('uid');key.value=get('key');
  const stop=s=>{want=false;say(s);button.textContent='Connecter le chat'};
  function connect(){
    clearTimeout(timer);say('Connexion…');const s=ws=new WebSocket('wss://ws.eulerstream.com?'+new URLSearchParams({uniqueId:uid.value.trim().replace(/^@/,''),apiKey:key.value.trim()}));
    s.onopen=()=>{if(s===ws)say('Connecté, en attente du chat.')};
    s.onmessage=async e=>{let f;try{f=JSON.parse(typeof e.data==='string'?e.data:await new Response(e.data).text())}catch{return}if(s!==ws)return;tries=0;heard=Date.now();if(!live){set(true);say('Chat connecté, tout est automatique.')}
      for(const m of f.messages||[f])try{const o=read(m.type,m.data);if(o)onEvent(o)}catch(x){console.warn(x)}};
    s.onclose=e=>{if(s!==ws)return;ws=null;set(false);if(!want)return;if(STOP[e.code]||tries>=60)return stop(STOP[e.code]||'Connexion impossible. Réessaie.');
      tries++;const off=e.code===4404||e.code===4005;say(off?'Tu n\'es pas encore en live. Je réessaie toutes les 30 secondes.':'Connexion perdue, nouvel essai…');timer=setTimeout(connect,off?30000:Math.min(30000,2000*tries))};
  }
  const begin=()=>{want=true;tries=0;button.textContent='Déconnecter';connect()};
  button.onclick=()=>{if(want){clearTimeout(timer);const s=ws;ws=null;s?.close();set(false);return stop('Chat déconnecté.')}
    if(!uid.value.trim()||!key.value.trim())return say('Remplis ton pseudo et ta clé.');put('uid',uid.value.trim());put('key',key.value.trim());begin()};
  // iPhone freezes the connection when Safari is left: open a new one on return, or after 2 silent minutes
  const again=()=>{if(!want||!ws)return;const s=ws;ws=null;s.close();set(false);heard=Date.now();connect()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(left&&Date.now()-left>8000)again()});
  setInterval(()=>{if(live&&!document.hidden&&Date.now()-heard>120000)again()},10000);
  if(uid.value&&key.value)begin();else say('Pas encore connecté.');
}
