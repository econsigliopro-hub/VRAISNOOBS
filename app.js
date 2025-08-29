/* Les Vrais Noobs — FX+ Premium */
const AudioFX = (()=>{
  let ctx;
  function ensure(){ if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)(); return ctx; }
  function beep(f=880, t=0.09, type='sine', vol=0.05){
    const c=ensure(); const o=c.createOscillator(); const g=c.createGain();
    o.type=type; o.frequency.value=f; g.gain.value=vol; o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime+t);
  }
  return {
    next:()=>beep(980,0.10,'triangle',0.07),
    refuse:()=>beep(220,0.12,'sawtooth',0.06),
    finish:()=>{beep(660,0.07); setTimeout(()=>beep(1020,0.1),90);}
  };
})();

const Confetti = (()=>{
  const cv = document.getElementById('confetti'); const cx = cv.getContext('2d');
  let W=innerWidth,H=innerHeight; cv.width=W; cv.height=H;
  const parts=[];
  const colors=['#ff3e9e','#ffd26f','#9dffb0','#87ceff','#ffffff'];
  function burst(x=W/2,y=H/3,n=160){
    for(let i=0;i<n;i++) parts.push({
      x,y,vx:(Math.random()-0.5)*7,vy:(Math.random()-1)*8-2,g:0.16+Math.random()*0.12,
      r:Math.random()*Math.PI,s:4+Math.random()*5,c:colors[i%colors.length],life:120+Math.random()*70
    });
  }
  function tick(){
    cx.clearRect(0,0,W,H);
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i]; p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.r+=0.1; p.life--;
      cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); cx.fillStyle=p.c; cx.fillRect(-p.s/2,-p.s/2,p.s,p.s); cx.restore();
      if(p.life<=0||p.y>H+50) parts.splice(i,1);
    }
    requestAnimationFrame(tick);
  } tick();
  addEventListener('resize',()=>{W=innerWidth;H=innerHeight;cv.width=W;cv.height=H;});
  return { burst };
})();

const state = {
  players: [],
  currentIdx: 0,
  lastPlayerIdx: null,
  activeCard: null,
  selectedCats: new Set(['Soft']),
  mixMode: false,
  decks: {"Soft": [{"q": "Fais un high‑five au ralenti avec {player}.", "s": 1}, {"q": "Raconte ta dernière petite honte… qui te fait rire aujourd’hui.", "s": 1}, {"q": "Montre l’emoji que tu abuses et explique pourquoi.", "s": 1}, {"q": "Imite une pub nulle pendant 7s.", "s": 1}, {"q": "Quel est ton snack de soirée ultime ?", "s": 1}, {"q": "Complimente {player} comme si c’était une star.", "s": 1}, {"q": "Danse 5s comme si tu venais de gagner.", "s": 1}, {"q": "Quel surnom honteux traîne encore ?", "s": 1}, {"q": "Raconte un fou rire mémorable.", "s": 1}, {"q": "Fais une grimace et garde‑la 3 secondes.", "s": 1}, {"q": "Quel talent inutile maîtrises‑tu ? Montre‑le.", "s": 1}, {"q": "Ton plaisir coupable musical ? Chante 5s.", "s": 1}, {"q": "Imite le bruit d’un objet du quotidien.", "s": 1}, {"q": "Offre un toast stylé à {player}.", "s": 1}, {"q": "Décris ta journée parfaite sans boulot.", "s": 1}, {"q": "Lis (si ok) le 3ᵉ message de ta discussion favorite.", "s": 1}, {"q": "Raconte un fail de cuisine (ou mime‑le).", "s": 1}, {"q": "Fais un mini beatbox 5 secondes.", "s": 1}, {"q": "Quel film/série réconfort tu recommandes ?", "s": 1}, {"q": "Pendant 10s, parle avec un accent au hasard.", "s": 1}, {"q": "Montre ton fond d’écran et explique‑le.", "s": 1}, {"q": "Échange ta place avec {player}.", "s": 1}, {"q": "Fais une photo selfie drôle avec {player}.", "s": 1}, {"q": "Raconte ton premier job/mission galère.", "s": 1}, {"q": "Ton hack cuisine express ?", "s": 1}, {"q": "Fais un « check collectif » avec tout le monde.", "s": 1}, {"q": "Fais un clin d’œil exagéré à {player}.", "s": 1}, {"q": "Imite un animal mignon 5 secondes.", "s": 1}, {"q": "Fais une annonce météo dramatique pour la soirée.", "s": 1}, {"q": "Raconte un souvenir d’enfance drôle.", "s": 1}, {"q": "Joue 10s à ‘statue’ : ne bouge plus.", "s": 1}, {"q": "Fais une choré improvisée de 7s.", "s": 1}, {"q": "Raconte un moment ‘ri au mauvais endroit’.", "s": 1}, {"q": "Quel est ton mot/expression fétiche ?", "s": 1}, {"q": "Chuchote un secret gentil à {player}.", "s": 1}, {"q": "Mime ta boisson préférée sans parler.", "s": 1}, {"q": "Raconte un rêve bizarre mais pas effrayant.", "s": 1}, {"q": "Quelle musique te met instantanément joyeux(se) ?", "s": 1}, {"q": "Demande un compliment à {player} et accepte‑le.", "s": 1}, {"q": "Fais une pub improvisée pour {player}.", "s": 1}, {"q": "Ton meilleur conseil anti‑galère ?", "s": 1}, {"q": "Imite une sonnerie de téléphone vintage.", "s": 1}, {"q": "Décris ta tenue de confort ultime.", "s": 1}, {"q": "Montre ton sticker/gif préféré (si possible).", "s": 1}, {"q": "Quelle appli tu supprimerais volontiers ?", "s": 1}, {"q": "Fais une pose héroïque 3 secondes.", "s": 1}, {"q": "Ton dernier achat inutile mais satisfaisant ?", "s": 1}, {"q": "Raconte un top souvenir avec {player}.", "s": 1}, {"q": "Complète : « Ce groupe est imbattable à… »", "s": 1}, {"q": "Montre ta meilleure danse de victoire 3s.", "s": 1}], "Hot": [{"q": "Regarde {player} dans les yeux 8s sans parler.", "s": 2}, {"q": "Donne à {player} un compliment charme très précis.", "s": 2}, {"q": "Choisis un duo pour un mini slow 10s (si ok).", "s": 2}, {"q": "Ton ‘green flag’ principal en amour ?", "s": 2}, {"q": "As‑tu déjà ghosté quelqu’un ?", "s": 2}, {"q": "Raconte un date gênant devenu drôle.", "s": 2}, {"q": "Décris ton style de drague en 3 mots.", "s": 2}, {"q": "Envoie (si ok) un ❤️ à {player}.", "s": 2}, {"q": "Ton ‘ick’ immédiat en date ?", "s": 2}, {"q": "Choisis quelqu’un pour une danse collée 8s (si ok).", "s": 2}, {"q": "Quel parfum/odeur te fait fondre ?", "s": 2}, {"q": "Quelle chanson te met en mode flirt ?", "s": 2}, {"q": "Ton plus beau souvenir de baiser (soft).", "s": 2}, {"q": "Fais un ‘charme walk’ de 5s.", "s": 2}, {"q": "Complimente la voix de {player}.", "s": 2}, {"q": "Ton meilleur icebreaker en DM ?", "s": 2}, {"q": "Lis (si ok) un DM mignon reçu.", "s": 2}, {"q": "Qui ici embrasserait le mieux (à ton avis) ?", "s": 2}, {"q": "Quel regard te fait perdre tes moyens ? Montre‑le 2s.", "s": 2}, {"q": "Fais un check complice avec {player}.", "s": 2}, {"q": "Ton endroit préféré pour un premier baiser ?", "s": 2}, {"q": "Raconte un râteau cocasse (sans méchanceté).", "s": 2}, {"q": "Quelle tenue te donne confiance +++ ?", "s": 2}, {"q": "Partage ton emoji flirt préféré.", "s": 2}, {"q": "Demande à {player} un compliment et savoure‑le.", "s": 2}, {"q": "Choisis un duo pour un selfie collé (si ok).", "s": 2}, {"q": "Propose une phrase d’accroche drôle à {player}.", "s": 2}, {"q": "Ton moment le plus spontané en rendez‑vous ?", "s": 2}, {"q": "As‑tu déjà stalké un ex/crush ?", "s": 2}, {"q": "Quel est ton « péché mignon » en amour ?", "s": 2}, {"q": "Mime une scène de film romantique célèbre.", "s": 2}, {"q": "Fais un toast « aux étincelles » avec {player}.", "s": 2}, {"q": "Décris ton date parfait en 15s.", "s": 2}, {"q": "Qui te met facilement le sourire ici ?", "s": 2}, {"q": "Ton meilleur souvenir de câlins (soft).", "s": 2}, {"q": "Écris « tu es dangereusement charmant(e) » à {player} (si ok).", "s": 2}, {"q": "Fais une danse très lente 6s avec {player} (si ok).", "s": 2}, {"q": "Quel compliment romantique tu veux plus souvent ?", "s": 2}, {"q": "As‑tu déjà texté « t’es là ? » à 2h du mat ?", "s": 2}, {"q": "Qui serait ton coach love ici ?", "s": 2}, {"q": "Donne un surnom mignon à {player}.", "s": 2}, {"q": "Propose une playlist date idéale.", "s": 2}, {"q": "Ton endroit préféré pour un slow ?", "s": 2}, {"q": "As‑tu déjà regretté un ghost ?", "s": 2}, {"q": "Quel regard ici te fait rougir ?", "s": 2}, {"q": "Mime ta technique de drague la plus nulle (fun).", "s": 2}, {"q": "Ton conseil d’or pour un 1er rendez‑vous ?", "s": 2}, {"q": "Qui inviterais‑tu pour un verre de minuit ?", "s": 2}, {"q": "Fais un compliment charmant collectif au groupe.", "s": 2}, {"q": "Fais un clin d’œil et une phrase d’accroche originale #1", "s": 2}], "Ultra Spicy": [{"q": "(Consentement) Oserais‑tu embrasser quelqu’un ici ? Qui ?", "s": 3}, {"q": "As‑tu déjà envoyé un message très chaud (sans détails) ?", "s": 3}, {"q": "Choisis {player} pour un massage épaules 15s (si ok).", "s": 3}, {"q": "Danse proche de {player} 8s (si ok).", "s": 3}, {"q": "Fais un eye contact ‘interdit’ 7s avec {player}.", "s": 3}, {"q": "Raconte une honte romantique‑hot devenue drôle (soft).", "s": 3}, {"q": "Ton ‘hard no’ absolu en intimité ?", "s": 3}, {"q": "Ton ‘safe rule’ quand ça chauffe ?", "s": 3}, {"q": "Écris à {player} : « je te dois un secret » (si ok).", "s": 3}, {"q": "Ton endroit préféré pour être embrassé(e) ?", "s": 3}, {"q": "As‑tu déjà été surpris(e) en flirt intense ?", "s": 3}, {"q": "Quel vêtement te rend dangereusement confiant(e) ?", "s": 3}, {"q": "Top 3 ‘turn‑ons’ non explicites ?", "s": 3}, {"q": "Fais un ‘slow’ ultra proche 10s avec {player} (si ok).", "s": 3}, {"q": "As‑tu déjà regretté un rapprochement ?", "s": 3}, {"q": "Fais un toast « au danger délicieux » avec {player}.", "s": 3}, {"q": "Décris un scénario spicy… version PG‑13.", "s": 3}, {"q": "Quelle bourde de message a tout fait capoter ?", "s": 3}, {"q": "Qui serait ton partenaire de role‑play (soft) ?", "s": 3}, {"q": "Montre ton ‘smirk’ (sourire coupable) à {player}.", "s": 3}, {"q": "Choisis un duo pour mimer une scène cinéma sensuelle (soft).", "s": 3}, {"q": "Écris une phrase mystérieuse à {player} (si ok).", "s": 3}, {"q": "Préféres‑tu initiative ou douceur ? Explique.", "s": 3}, {"q": "Ton compliment intime préféré (soft) ?", "s": 3}, {"q": "Qui ici a une énergie dangereusement attirante ?", "s": 3}, {"q": "Ton souvenir romantique le plus « film » ?", "s": 3}, {"q": "As‑tu déjà proposé un ‘après’ de manière stylée ?", "s": 3}, {"q": "Décris ton slow parfait (ambiance, musique).", "s": 3}, {"q": "Quel regard ici te met K.O. ? Montre‑le 2s.", "s": 3}, {"q": "Selfie duo ‘hot vibes’ avec {player} (si ok).", "s": 3}, {"q": "Ton meilleur conseil pour garder la tête froide ?", "s": 3}, {"q": "Quel secret de séduction appris tard ?", "s": 3}, {"q": "As‑tu déjà eu un baiser sous la pluie ?", "s": 3}, {"q": "Quelle phrase te fait craquer immédiatement ?", "s": 3}, {"q": "Propose une scène ‘tension maximum’ (soft) à jouer avec {player}.", "s": 3}, {"q": "Fais 10s de danse très proche (si ok) avec musique imaginée.", "s": 3}, {"q": "As‑tu déjà quitté un rendez‑vous : ‘nope’ ?", "s": 3}, {"q": "Ton compliment reçu le plus marquant ?", "s": 3}, {"q": "Qui choisirais‑tu pour un duo karaoké sensuel ?", "s": 3}, {"q": "Écris « tu me rends électrique » à {player} (si ok).", "s": 3}, {"q": "Décris un moment où ‘tout le monde avait compris’.", "s": 3}, {"q": "Ton top 3 lieux pour un baiser (soft).", "s": 3}, {"q": "As‑tu déjà eu un deal ‘friends‑with‑benefits’ ?", "s": 3}, {"q": "Montre un regard ‘interdit’ 3s à {player}.", "s": 3}, {"q": "Quel est ton signal secret pour dire ‘let’s go’ ?", "s": 3}, {"q": "Choisis quelqu’un pour une posture de slow cinéma 5s (si ok).", "s": 3}, {"q": "Raconte une tension trop palpable pour être ignorée.", "s": 3}, {"q": "Quelle limite est non négociable ?", "s": 3}, {"q": "Qui ici ferait un duo photo ‘magazine’ avec toi ?", "s": 3}, {"q": "Fais un compliment spicy mais élégant à {player}.", "s": 3}], "Custom": []},
  sfx: true,
  vibe: true,
  confetti: true,
  remember: true,
  timerSecs: 10,
};

const el = (id)=>document.getElementById(id);
const playerName=el('playerName'), addPlayer=el('addPlayer'), bulkSample=el('bulkSample');
const shufflePlayers=el('shufflePlayers'), clearPlayers=el('clearPlayers'), chips=el('playerChips');
const categoryToggles=el('categoryToggles'), mixMode=el('mixMode'), randomCategory=el('randomCategory');
const optSfx=el('optSfx'),optVibe=el('optVibe'),optConfetti=el('optConfetti'),optRemember=el('optRemember'),optTimer=el('optTimer');
const turnName=el('turnName'), timer=el('timer'), timerText=el('timerText'), progress=el('progress');
const cardText=el('cardText'), refuseBtn=el('refuse'), nextBtn=el('next');
const customInput=el('customInput'), addCustom=el('addCustom'), clearCustom=el('clearCustom'), customCount=el('customCount');

function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } }
function saveLocal(){ if(!state.remember) return; localStorage.setItem('noobs_players', JSON.stringify(state.players)); }
function loadLocal(){
  try{ const s=localStorage.getItem('noobs_players'); if(s) state.players=JSON.parse(s)||[]; }catch(_){}
}
function otherPlayerName(exceptIdx){
  if(state.players.length<=1) return 'un joueur';
  let i; do{ i=Math.floor(Math.random()*state.players.length); } while(i===exceptIdx);
  return state.players[i];
}
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

function renderPlayers(){
  chips.innerHTML='';
  state.players.forEach((p,i)=>{
    const c=document.createElement('div'); c.className='chip'+(i===state.currentIdx?' active':'');
    c.innerHTML=`<span>👤 ${p}</span>`;
    const del=document.createElement('button'); del.className='del'; del.setAttribute('aria-label','Supprimer');
    del.textContent='×'; del.onclick=()=>{ state.players.splice(i,1); if(state.currentIdx>=state.players.length) state.currentIdx=0;
      saveLocal(); renderPlayers(); updateTurn(); };
    c.appendChild(del);
    chips.appendChild(c);
  });
}
function updateTurn(){
  turnName.textContent = state.players.length? state.players[state.currentIdx] : '—';
}

const CAT_META = {
  'Soft': { desc:'Ice‑breakers fun', color:'#7ad7ff' },
  'Hot': { desc:'Flirt & charme', color:'#ffa8d8' },
  'Ultra Spicy': { desc:'Tension max (PG‑13)', color:'#ffd26f' },
  'Custom': { desc:'Tes cartes', color:'#9dffb0' }
};
function renderCategories(){
  categoryToggles.innerHTML='';
  Object.keys(state.decks).forEach(cat=>{
    const box=document.createElement('div'); box.className='cat';
    const active = state.selectedCats.has(cat);
    if(active) box.classList.add('active');
    box.innerHTML = `<b>${cat}</b><small>${CAT_META[cat]?.desc||''}</small>`;
    box.onclick=()=>{
      if(cat==='Custom' && state.decks.Custom.length===0){ pulse(cardText, "Ajoute d'abord une carte custom"); return; }
      if(!state.mixMode) state.selectedCats.clear();
      if(state.selectedCats.has(cat)) state.selectedCats.delete(cat); else state.selectedCats.add(cat);
      renderCategories();
    };
    categoryToggles.appendChild(box);
  });
}

function nextCardFromSelection(){
  const cats = [...state.selectedCats];
  if(cats.length===0) return null;
  const chosenCat = state.mixMode ? cats[rand(0,cats.length-1)] : cats[0];
  const deck = state.decks[chosenCat];
  if(!deck || deck.length===0) return null;
  const card = deck.shift();
  state.decks[chosenCat].push(card);
  return { ...card, cat: chosenCat };
}

let timerId=null, timerLeft=0, timerTotal=0;
function startTimer(seconds){
  clearInterval(timerId);
  if(!seconds){ timer.hidden=true; return; }
  timer.hidden=false; timerTotal=seconds; timerLeft=seconds; updateTimerUI();
  timerId=setInterval(()=>{
    timerLeft-=1; updateTimerUI();
    if(timerLeft<=0){
      clearInterval(timerId); timer.hidden=true;
      state.sfx && AudioFX.finish();
      state.vibe && navigator.vibrate && navigator.vibrate([50,50,50]);
      state.confetti && Confetti.burst(innerWidth/2, innerHeight/3, 220);
    }
  },1000);
}
function updateTimerUI(){
  timerText.textContent=String(Math.max(0,timerLeft));
  const C=339.292; const offset=C*(1-(timerLeft/timerTotal||0));
  progress.style.strokeDashoffset = String(offset);
}

function showCard(text, accent=false){
  cardText.classList.remove('in','shake'); void cardText.offsetWidth;
  cardText.textContent=text;
  cardText.classList.add('in');
  if(accent) cardText.classList.add('shake');
}
function pulse(el, msg){ showCard(msg,true); }

function drawForCurrent(){
  if(state.players.length===0){ showCard('Ajoute des joueurs.'); return; }
  if(state.selectedCats.size===0){ showCard('Sélectionne au moins une catégorie.'); return; }
  const card = nextCardFromSelection();
  if(!card){ showCard('Plus de cartes dans ces catégories.'); return; }
  state.activeCard = card;
  state.lastPlayerIdx = state.currentIdx;
  const who = state.players[state.currentIdx];
  const other = otherPlayerName(state.lastPlayerIdx);
  const text = String(card.q).replace(/\{player\}/g, other);
  const sips = rand(2,7);
  showCard(`${who} • ${text} (Refus → ${sips} gorgées)`);
  if(state.sfx) AudioFX.next();
  if(state.vibe && navigator.vibrate) navigator.vibrate(12);
  startTimer(state.timerSecs||0);
}

function advanceTurn(){
  if(state.players.length===0) return;
  state.currentIdx = (state.currentIdx + 1) % state.players.length;
  updateTurn();
}

addPlayer.onclick = ()=>{
  const name = (playerName.value||'').trim();
  if(!name) return;
  state.players.push(name);
  playerName.value=''; saveLocal(); renderPlayers(); updateTurn();
};
playerName.addEventListener('keydown',e=>{ if(e.key==='Enter') addPlayer.click(); });
bulkSample.onclick = ()=>{
  if(state.players.length) return;
  state.players = ['Alice','Bob','Chloé','Eli','Léa','Max'];
  saveLocal(); renderPlayers(); updateTurn();
};
shufflePlayers.onclick = ()=>{ shuffle(state.players); state.currentIdx=0; renderPlayers(); updateTurn(); };
clearPlayers.onclick = ()=>{ state.players=[]; state.currentIdx=0; saveLocal(); renderPlayers(); updateTurn(); };

mixMode.onchange = ()=>{ state.mixMode = mixMode.checked; };
randomCategory.onclick = ()=>{
  const cats = Object.keys(state.decks).filter(c=>c!=='Custom'||state.decks.Custom.length>0);
  const pick = cats[rand(0,cats.length-1)];
  state.selectedCats = new Set([pick]);
  renderCategories();
};

optSfx.onchange = ()=> state.sfx = optSfx.checked;
optVibe.onchange = ()=> state.vibe = optVibe.checked;
optConfetti.onchange = ()=> state.confetti = optConfetti.checked;
optRemember.onchange = ()=>{ state.remember = optRemember.checked; if(!state.remember) localStorage.removeItem('noobs_players'); };
optTimer.onchange = ()=> state.timerSecs = parseInt(optTimer.value||'0',10);

let cardShown=false;
nextBtn.onclick = ()=>{
  if(!state.activeCard) { // première pioche
    drawForCurrent();
    cardShown = true;
  } else {
    advanceTurn();
    state.activeCard = null;
    drawForCurrent();
    cardShown = true;
  }
};

refuseBtn.onclick = ()=>{
  if(!state.activeCard) return;
  clearInterval(timerId); timer.hidden=true;
  const who = state.players[state.lastPlayerIdx ?? state.currentIdx] || 'Un joueur';
  const sips = rand(2,7);
  showCard(`${who} a REFUSÉ 😅 → ${sips} gorgées !`, true);
  state.sfx && AudioFX.refuse();
  state.vibe && navigator.vibrate && navigator.vibrate([60,40,60]);
  state.activeCard = null;
  advanceTurn();
};

addCustom.onclick = ()=>{
  const t = (customInput.value||'').trim();
  if(!t) return;
  state.decks['Custom'].push({q:t,s:2});
  customInput.value='';
  updateCustomCount();
};
clearCustom.onclick = ()=>{ state.decks['Custom'] = []; updateCustomCount(); };
function updateCustomCount(){
  const n = state.decks['Custom'].length;
  customCount.textContent = n===0? '0 carte custom' : (n===1? '1 carte custom' : `${n} cartes custom`);
}

function mountCategories(){ renderCategories(); }

window.addEventListener('load', ()=>{
  loadLocal(); renderPlayers(); updateTurn();
  mixMode.checked = state.mixMode;
  optSfx.checked=state.sfx; optVibe.checked=state.vibe; optConfetti.checked=state.confetti; optRemember.checked=state.remember;
  optTimer.value=String(state.timerSecs);
  updateCustomCount();
  mountCategories();
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
});
