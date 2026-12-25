// Add the Firebase web config here after creating a project. Static hosting still works;
// Firebase Realtime Database is used only to sync the host and player screens.
const firebaseConfig = {
  apiKey: "PASTE_API_KEY_HERE",
  authDomain: "PASTE_PROJECT_ID_HERE.firebaseapp.com",
  databaseURL: "https://PASTE_PROJECT_ID_HERE-default-rtdb.firebaseio.com",
  projectId: "PASTE_PROJECT_ID_HERE",
  appId: "PASTE_APP_ID_HERE"
};

const questions = [
  {q:'Какие цветы любит Сырга?',a:['Пионы','Эустомы','Тюльпаны','Ромашки'],correct:1},
  {q:'Какой цвет ей особенно нравится?',a:['Чёрный','Белый','Зелёный','Красный'],correct:0},
  {q:'Какое блюдо она выберет среди разных вариантов?',a:['Плов','Манты','Фетучини','Лагман'],correct:2},
  {q:'Какого рэпера она любит слушать?',a:['Скриптонит','Бакр','Miyagi','Джах Халиб'],correct:1},
  {q:'Какую писательницу любит Сырга?',a:['Сару Джио','Агату Кристи','Джоджо Мойес','Джейн Остин'],correct:0},
  {q:'Какой её любимый фильм?',a:['«Подставной город»','«Ночной маршрут»','«Большой побег»','«Тихий район»'],correct:0},
  {q:'Какой парень из «Уэнсдей» ей нравится больше?',a:['Тайлер Галпин','Ксавье Торп','Лукас Уокер','Аякс Петрополус'],correct:0,photo:true},
  {q:'Какой образ парней ей больше по вкусу?',a:['Спортивный и яркий','Классический и полуклассический','Уличный и свободный','Рокерский и кожаный'],correct:1},
  {q:'Какой парень нужен Сырга?',a:['Просто хороший','Очень весёлый','ИДЕАЛЬНЫЙ','Слегка загадочный'],correct:2},
  {q:'Какой бренд связан с вашим приколом?',a:['Calvin Klein','Tommy Hilfiger','Ralph Lauren','Michael Kors'],correct:0},
  {q:'Когда она смеётся над тупыми шутками?',a:['По понедельникам','По средам','По пятницам','По воскресеньям'],correct:1},
  {q:'Какой у неё вайб?',a:['Шумная и непредсказуемая','Элегантная и опасно спокойная','Застенчивая и рассеянная','Весёлая и хаотичная'],correct:1},
  {q:'Какой выходной ей подходит?',a:['Спать и остаться дома','Рано встать и гулять','Поехать за город','Весь день по магазинам'],correct:0},
  {q:'Когда она открывает Instagram?',a:['Только по средам','Каждый вечер','По выходным','Раз в месяц'],correct:0},
  {q:'Что Сырга отмечает в списке в заметках?',a:['Кафе Бишкека, где уже побывала','Книги, которые хочет прочитать','Машины, которые хочет купить','Фильмы, которые хочет посмотреть'],correct:0},
  {q:'Что она думает о CHANGAN?',a:['Хвалит эту марку машин','Предпочитает только спорткары','Не интересуется машинами','Выбирает только старые модели'],correct:0},
  {q:'Как она относится к учёбе?',a:['Ей правда нравится учиться','Учится только перед экзаменом','Старается всё пропускать','Предпочитает не говорить об этом'],correct:0},
  {q:'Какую работу она хочет в будущем?',a:['Творческую и свободную','Хорошую и высокооплачиваемую','Спокойную и недалёкую','Временную и несложную'],correct:1},
  {q:'Что Сырга сделала, когда познакомилась с Аидой?',a:['Сразу начала разговор','Отвернулась от Аиды','Позвала всех гулять','Попросила сделать фото'],correct:1},
  {q:'Каких животных она не любит?',a:['Кошек','Собак','Кроликов','Хомяков'],correct:0}
];
const letters=['А','Б','В','Г'];
const $=s=>document.querySelector(s); const screens=['welcome','join','waiting','host'];
function show(id){screens.forEach(s=>$('#'+s).classList.toggle('hidden',s!==id));}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
const codeParam=new URLSearchParams(location.search).get('room'); if(codeParam) $('#room-code').value=codeParam;
let db=null, room='EUSTOMA', playerId=localStorage.getItem('serga-player-id')||crypto.randomUUID(), playerName='', unsubscribeFns=[];
let status=s=>$('#'+s);
const configured=()=>firebaseConfig.apiKey!=='PASTE_API_KEY_HERE'&&!firebaseConfig.databaseURL.includes('PASTE_PROJECT_ID_HERE');
async function connect(){
 if(!configured()) return false;
 try{const [appMod,dbMod,authMod]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js')]);const app=appMod.initializeApp(firebaseConfig);const auth=authMod.getAuth(app);await authMod.signInAnonymously(auth);db=dbMod.getDatabase(app);return true;}catch(e){console.error(e);return false;}
}
async function joinRoom(){
 playerName=$('#player-name').value.trim();room=($('#room-code').value.trim()||'EUSTOMA').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
 if(!playerName){$('#join-status').textContent='Напиши имя, чтобы подключиться.';return;}
 const ok=await connect(); if(!ok){$('#join-status').textContent='Синхронизация пока не настроена. Ведущей нужно один раз подключить Firebase — см. README.';return;}
 const rdb=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js');
 const pRef=rdb.ref(db,`rooms/${room}/players/${playerId}`); await rdb.set(pRef,{name:playerName,joinedAt:Date.now(),online:true}); rdb.onDisconnect(pRef).update({online:false});
 localStorage.setItem('serga-player-id',playerId);$('#waiting-name').textContent=playerName;show('waiting');
 const qRef=rdb.ref(db,`rooms/${room}/current`);const unsub=rdb.onValue(qRef,snap=>renderPlayerQuestion(snap.val(),rdb));unsubscribeFns.push(unsub);
}
$('#join-button').onclick=joinRoom;$('#player-name').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom();});
function renderPlayerQuestion(state,rdb){const qbox=$('#player-question'),grid=$('#answer-grid'),st=$('#player-status');grid.innerHTML='';if(!state||state.index<0){qbox.classList.add('hidden');st.textContent='Ты в списке! Ждём, пока ведущая начнёт игру…';return;}if(state.index>=questions.length){qbox.classList.add('hidden');st.textContent=`Игра окончена! Спасибо, ${playerName} 💐`;return;}const q=questions[state.index];qbox.classList.remove('hidden');qbox.innerHTML=`<small class="eyebrow">ВОПРОС ${String(state.index+1).padStart(2,'0')} / 20</small><div style="margin-top:12px">${q.q}</div>`;st.textContent='Выбери ответ на своём телефоне';q.a.forEach((answer,i)=>{const b=document.createElement('button');b.className='answer-button';b.innerHTML=`<span>${letters[i]}</span>${answer}`;if(state.revealed&&i===q.correct)b.classList.add('selected');b.onclick=async()=>{if(state.revealed)return;await rdb.set(rdb.ref(db,`rooms/${room}/answers/${state.index}/${playerId}`),{name:playerName,choice:i,at:Date.now()});grid.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');st.textContent='Ответ принят. Можно поменять до следующего вопроса.';};grid.append(b);});}
$('#host').querySelector('[data-go]');
async function enterHost(){room='EUSTOMA';$('#room-display').textContent=room;const ok=await connect();if(!ok){$('#host-status').textContent='Добавь настройки Firebase по инструкции в README, чтобы включить живые подключения.';return;}const rdb=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js');const listRef=rdb.ref(db,`rooms/${room}/players`);unsubscribeFns.push(rdb.onValue(listRef,snap=>renderRoster(snap.val())));const currentRef=rdb.ref(db,`rooms/${room}/current`);unsubscribeFns.push(rdb.onValue(currentRef,snap=>renderHostQuestion(snap.val())));const ansRef=rdb.ref(db,`rooms/${room}/answers`);unsubscribeFns.push(rdb.onValue(ansRef,snap=>renderAnswers(snap.val())));$('#host-status').textContent='Синхронизация работает. Игрокам отправь ссылку с кодом EUSTOMA.';}
function renderRoster(players){const list=$('#players-list');list.innerHTML='';const items=Object.values(players||{}).filter(p=>p.online!==false);$('#player-count').textContent=items.length;if(!items.length){list.innerHTML='<li class="empty">Пока никто не подключился</li>';return;}items.forEach(p=>{const li=document.createElement('li');li.textContent='✳  '+p.name;list.append(li);});}
function renderHostQuestion(state){const box=$('#host-question');if(!state||state.index<0){box.innerHTML='<div class="host-placeholder">Здесь появятся вопросы<br>и ответы игроков</div>';return;}if(state.index>=questions.length){box.innerHTML='<div class="question-card">Игра завершена. Спасибо, что играли! 💐</div>';return;}const q=questions[state.index];box.innerHTML=`<div class="question-card"><small class="eyebrow">ВОПРОС ${String(state.index+1).padStart(2,'0')} / 20</small><div style="margin-top:12px">${q.q}</div></div><div class="host-options">${q.a.map((a,i)=>`<div class="host-option" data-choice="${i}"><b>${letters[i]}.</b> ${a}<span class="votes">0</span><span class="names"></span></div>`).join('')}</div><div class="host-answer"></div>`;if(q.photo){box.insertAdjacentHTML('beforeend','<p class="status">Варианты — парни из сериала. Фото добавим по выбранному тобой набору.</p>');}if(state.revealed)reveal();}
let answersCache={};function renderAnswers(data){answersCache=data||{};const state=window.currentState;if(!state||state.index<0)return;const group=answersCache[state.index]||{};document.querySelectorAll('.host-option').forEach(el=>{const i=Number(el.dataset.choice),votes=Object.values(group).filter(a=>a.choice===i);el.querySelector('.votes').textContent=`${votes.length} ответ${votes.length===1?'':'а'}`;el.querySelector('.names').textContent=votes.map(v=>v.name).join(', ');});}
window.currentState=null;const oldRenderHostQuestion=renderHostQuestion;renderHostQuestion=function(s){window.currentState=s;oldRenderHostQuestion(s);renderAnswers(answersCache);};
function reveal(){const s=window.currentState;if(!s||s.index<0||s.index>=questions.length)return;const q=questions[s.index];document.querySelectorAll('.host-option').forEach(el=>el.classList.toggle('correct',Number(el.dataset.choice)===q.correct));const ans=$('.host-answer');if(ans)ans.textContent=`Правильный ответ: ${letters[q.correct]} — ${q.a[q.correct]}`;}
$('#start-game').onclick=async()=>{await startAt(0)};$('#next-question').onclick=async()=>{const s=window.currentState;if(!s)return;await startAt(Math.min(questions.length,s.index+1));};$('#reveal-answer').onclick=async()=>{if(!db)return;const s=window.currentState;if(!s||s.index<0||s.index>=questions.length)return;const rdb=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js');await rdb.update(rdb.ref(db,`rooms/${room}/current`),{revealed:true});reveal();};
async function startAt(index){if(!db){await enterHost();if(!db)return;}const rdb=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js');await rdb.set(rdb.ref(db,`rooms/${room}/current`),{index,revealed:false});if(index===0)await rdb.remove(rdb.ref(db,`rooms/${room}/answers`));}
$('#copy-link').onclick=async()=>{const link=`${location.origin}${location.pathname}?room=${room}`;try{await navigator.clipboard.writeText(link);$('#host-status').textContent='Ссылка скопирована — отправь её игрокам.';}catch{$('#host-status').textContent=link;}};
document.querySelector('[data-go="host"]').addEventListener('click',()=>setTimeout(enterHost,0));
