(function(){
'use strict';
const L=window.BingoLogic;
const $=id=>document.getElementById(id);
const STORAGE_KEY='bingo_inteligente_v1'; // mantém compatibilidade com sessões anteriores
const initialRows=L.ART_GROUPS.map(row=>[...row]);
let state={sourceRows:initialRows,mode:'groups',items:L.defaultItems(),draws:[],queue:[],players:[],gridRows:10,gridCols:3,autoLayout:true,cardRows:4,cardCols:5,cardAuto:true,layoutMode:'together',layoutSeed:123456789};
let saved=false;
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let toastTimer;
function notify(message,error=false){
 const e=$('toast');e.textContent=message;e.className='toast on'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.className='toast',4500);
 if(typeof managementOpen==='function'&&managementOpen()){
  const msg=$('mgMessage');msg.hidden=false;msg.textContent=message;msg.className='mg-message'+(error?' is-error':'');
 }
}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));saved=true;$('saveStatus').textContent='Salvo neste navegador'}catch(e){$('saveStatus').textContent='Sem gravação local disponível';saved=false}}
function validateState(input){
 if(!input||!Array.isArray(input.sourceRows)||!Array.isArray(input.draws)||!Array.isArray(input.players))throw new Error('Arquivo de sessão inválido.');
 const mode=input.mode==='individual'?'individual':'groups';
 const rows=L.tidyRows(input.sourceRows);const items=L.groupsToItems(rows,mode);
 const ids=new Set(items.map(i=>i.id));
 const draws=[...new Set(input.draws.filter(id=>ids.has(id)))];
 const queue=(input.queue||[]).filter(id=>ids.has(id)&&!draws.includes(id));
 const players=L.parsePlayers([{name:'Cartelas',rows:[['Participante','Pedra 1'],...input.players.map(p=>[p.name,...p.items])]}]);
 return {sourceRows:rows,mode,items,draws,queue,players,
  gridRows:Math.max(1,Math.min(100,Number(input.gridRows)||10)),gridCols:Math.max(1,Math.min(20,Number(input.gridCols)||3)),autoLayout:input.autoLayout!==false,
  cardRows:Math.max(1,Math.min(100,Number(input.cardRows)||4)),cardCols:Math.max(1,Math.min(20,Number(input.cardCols)||5)),cardAuto:input.cardAuto!==false,
  layoutMode:['together','two','shuffled'].includes(input.layoutMode)?input.layoutMode:'together',
  layoutSeed:(Number(input.layoutSeed)>>>0)||123456789};
}
function loadStored(){try{const data=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(data){state=validateState(data);$('saveStatus').textContent='Sessão recuperada'}}catch(e){console.warn('Dados locais não recuperados:',e)}}
function maximumGroupSize(){
 // Nos sorteios individuais, cada pedra é independente; na modalidade
 // vinculada, cada linha do dicionário continua sendo seu próprio grupo.
 if(state.mode!=='groups')return 1;
 return Math.max(1,...state.sourceRows.map(row=>row.filter(Boolean).length));
}
function updateLayoutOptions(){
 const size=maximumGroupSize();
 const options=size>=3?
  [['together','Trio: mostrar as 3 palavras juntas'],['two','Trio: mostrar 2 juntas e a 3ª separada'],['shuffled','Trio: mostrar as 3 espalhadas pela matriz']]:
  size===2?
  [['together','Par: mostrar as 2 palavras lado a lado'],['shuffled','Par: mostrar as 2 palavras em posições diferentes']]:
  [['together','Mostrar os itens na ordem da planilha'],['shuffled','Espalhar os itens pela matriz']];
 if(size<3&&state.layoutMode==='two')state.layoutMode='together';
 const control=$('layoutMode');
 const code=options.map(([value,label])=>`<option value="${value}">${esc(label)}</option>`).join('');
 if(control.innerHTML!==code)control.innerHTML=code;
 control.value=state.layoutMode;
 $('btnReshuffle').hidden=state.layoutMode!=='shuffled';
 const help=state.layoutMode==='two'?
  'Nos trios, as duas primeiras palavras ficam lado a lado; a terceira aparece em outra região. As três continuam sendo sorteadas, uma por vez, na ordem do dicionário.':
  state.layoutMode==='shuffled'?
  size===1?'Apenas a disposição visual muda. Os números ou nomes continuam sendo sorteados individualmente.':'Apenas as posições mudam. O sorteio vinculado mantém 1ª → 2ª → 3ª palavra, independentemente de onde apareçam na matriz.':
  size===1?'Pedras exibidas na ordem original. O sorteio individual continua aleatório.':'As palavras de cada par/trio aparecem próximas, na ordem do dicionário. A cada clique, o sorteio segue a sequência do grupo.';
 $('layoutModeHelp').textContent=help;
}
function matrixVisualSlots(){
 return L.visualSlots(state.items,state.gridCols,state.layoutMode,state.layoutSeed,state.mode==='groups');
}
function setControls(){
 updateLayoutOptions();
 $('drawMode').value=state.mode;$('gridRows').value=state.gridRows;$('gridCols').value=state.gridCols;$('autoLayout').checked=state.autoLayout;
 $('cardRows').value=state.cardRows;$('cardCols').value=state.cardCols;$('cardAuto').checked=state.cardAuto;
}
function adjustLayout(){
 const length=matrixVisualSlots().length,cols=Math.max(1,state.gridCols);
 const required=Math.ceil(length/cols);
 if(state.autoLayout)state.gridRows=required;
 else if(state.gridRows*cols<length){state.gridRows=required;notify('Linhas ampliadas para exibir as pedras e manter os grupos juntos.')}
 $('gridRows').value=state.gridRows;
 const spacers=matrixVisualSlots().filter(x=>x===null).length;
 $('layoutHint').textContent=`${state.gridRows} linhas × ${state.gridCols} colunas · ${state.items.length} pedras`+(spacers?` · ${spacers} espaços para alinhar grupos`: '');
}
function adjustCardLayout(){
 const maxCount=state.players.length?Math.max(1,...state.players.map(p=>p.items.length)):20;
 const required=Math.ceil(maxCount/Math.max(1,state.cardCols));
 if(state.cardAuto)state.cardRows=required;
 else if(state.cardRows*state.cardCols<maxCount){state.cardRows=required;notify('As linhas das cartelas foram ampliadas para exibir todas as pedras.')}
 $('cardHint').textContent=`${state.cardRows} linhas × ${state.cardCols} colunas · ${state.cardRows*state.cardCols} posições`;
}
function render(){
 updateLayoutOptions();
 adjustLayout();adjustCardLayout();setControls();
 const s=L.computeScores(state.items,state.draws,state.players);
 $('statTotal').textContent=state.items.length;
 $('statDrawn').textContent=state.draws.length;
 $('statPlayers').textContent=state.players.length;
 $('statWinners').textContent=s.filter(p=>p.complete).length;
 const last=state.items.find(it=>it.id===state.draws.at(-1));
 $('statLast').textContent=last?.text||'—';
 $('currentStone').textContent=last?.text||'Aguardando o primeiro sorteio';
 $('btnDraw').disabled=state.draws.length>=state.items.length;
 $('fsDraw').disabled=state.draws.length>=state.items.length;
 let next='';
 if(state.draws.length>=state.items.length)next='Todas as pedras foram sorteadas.';
 else if(state.queue.length)next='Próxima pedra vinculada: '+(state.items.find(it=>it.id===state.queue[0])?.text||'');
 else next=state.mode==='groups'?'Próximo sorteio inicia um novo grupo aleatório':'Próxima pedra será escolhida aleatoriamente';
 $('queueMessage').textContent=next;
 renderMatrix();renderHistory();renderPlayers(s);renderFullscreenOverview(s);
 renderManagement(s);
 save();
}
function renderMatrix(){
 const drawn=new Set(state.draws),last=state.draws.at(-1),slots=state.gridRows*state.gridCols;
 const layout=matrixVisualSlots(), byId=new Map(state.items.map((it,i)=>[it.id,{it,index:i+1}]));
 const cells=Array.from({length:slots},(_,position)=>{
  const id=layout[position];
  if(!id)return '<div class="stone stone-empty" aria-hidden="true"></div>';
  const entry=byId.get(id);if(!entry)return '<div class="stone stone-empty" aria-hidden="true"></div>';
  const {it,index}=entry;
  const className=id===last?'is-last':drawn.has(id)?'is-drawn':'';
  // O índice representa a identidade original da pedra, nunca sua posição
  // depois do embaralhamento. A fila de sorteio usa apenas it.id.
  return `<div class="stone ${className}" title="${esc(it.text)}"><span class="stone-index">${String(index).padStart(2,'0')}</span><span class="stone-label">${esc(it.text)}</span></div>`;
 }).join('');
 for(const id of ['matrixGrid','fsMatrixGrid']){
  const grid=$(id);grid.style.gridTemplateColumns=`repeat(${state.gridCols}, minmax(0,1fr))`;
  grid.innerHTML=cells;
 }
 $('fsMatrixGrid').style.setProperty('--fs-rows',state.gridRows);
 const groups=new Set(state.items.map(x=>x.group));
 $('matrixDetails').textContent=`${state.items.length} pedras • ${state.mode==='groups'?groups.size+' grupos':'sorteios individuais'}`;
 const drawLabel=state.mode==='groups'?'sorteio vinculado preservado':'sorteio individual preservado';
 $('matrixOrderLabel').textContent=(state.layoutMode==='shuffled'?'Matriz embaralhada':
  state.layoutMode==='two'?'Duas juntas + terceira separada':'Grupos/pedras em sequência')+' · '+drawLabel;
 requestAnimationFrame(fitStoneText);
}
function estimateLines(ctx,text,maxWidth){
 // Quebra somente ENTRE palavras. Nunca divide Curitiba ou Rondônia no meio.
 const words=String(text||'').split(/\s+/).filter(Boolean);let lines=1,line='';
 if(!words.length)return 1;
 for(const word of words){
  const trial=line?line+' '+word:word;
  if(ctx.measureText(trial).width<=maxWidth){line=trial;continue}
  if(line){lines++;line=''}
  // Palavra isolada permanece inteira; a fonte é reduzida pelo ajuste responsivo.
  line=word;
 }
 return lines;
}
function fitsLongestWord(ctx,text,width){
 return String(text||'').split(/\s+/).filter(Boolean).every(w=>ctx.measureText(w).width<=width+1);
}
const measureCanvas=document.createElement('canvas');const measure=measureCanvas.getContext('2d');
function fitStoneText(){
 if(!measure)return;
 const isPresentation=document.fullscreenElement===$('presentation');
 const grids=[$('matrixGrid'),...(isPresentation?[$('fsMatrixGrid')]:[])];
 for(const grid of grids){
  const projection=grid.id==='fsMatrixGrid';
  const cells=grid.querySelectorAll('.stone:not(.stone-empty)');
  if(!projection){
   cells.forEach(cell=>{
    const t=cell.querySelector('.stone-label');if(!t)return;
    const width=Math.max(cell.clientWidth-14,15);
    measure.font='800 11px system-ui';
    const minimum=estimateLines(measure,t.textContent,width)*11*1.15+22;
    cell.style.minHeight=Math.max(67,Math.ceil(minimum))+'px';
   });
  }
  cells.forEach(cell=>{
   const t=cell.querySelector('.stone-label');if(!t)return;
   const width=Math.max(cell.clientWidth-(projection?20:14),15);
   const height=Math.max(cell.clientHeight-(projection?15:20),16);
   let lo=projection?7:7,hi=projection?Math.min(46,Math.round(width/5)+12):Math.min(22,Math.round(width/6)+9);
   while(lo<hi){const mid=Math.ceil((lo+hi)/2);measure.font=`800 ${mid}px system-ui`;
    const lines=estimateLines(measure,t.textContent,width);
    if(lines*mid*1.12<=height&&fitsLongestWord(measure,t.textContent,width))lo=mid;else hi=mid-1;
   }
   t.style.fontSize=lo+'px';
  });
 }
}
function renderHistory(){
 const map=new Map(state.items.map(x=>[x.id,x]));
 $('historyCount').textContent=state.draws.length;
 $('history').innerHTML=state.draws.length?state.draws.map((id,i)=>({id,i})).reverse().map(({id,i})=>{
  const it=map.get(id);if(!it)return '';
  return `<li class="${i===state.draws.length-1?'latest':''}"><b>${esc(it.text)}</b><small>${String(i+1).padStart(2,'0')}ª pedra</small></li>`;
 }).join(''):'<li class="empty-history">Nenhuma pedra sorteada.</li>';
}
function renderPlayers(scores){
 $('playersCount').textContent=state.players.length+' alunos';
 const search=L.normalize($('playerSearch').value);
 const shown=scores.filter(p=>L.normalize(p.name).includes(search));
 $('playersList').innerHTML=shown.length?shown.map(p=>{
  const label=p.complete?`Cartela completa no ${p.finishedAt}º sorteio`:
   p.unknown.length?`${p.unknown.length} pedra(s) não encontrada(s) na matriz`:'Aguardando os próximos sorteios';
  return `<div class="player ${p.complete?'winner':''}" data-player="${p.index}" tabindex="0" role="button" aria-label="Ver cartela de ${esc(p.name)}">
   <div class="player-top"><div class="player-name"><span class="rank">${p.rank}º</span><strong>${esc(p.name)}</strong></div><span class="progress-count">${p.matched}/${p.total}</span></div>
   <div class="progress-track"><div class="progress-bar" style="width:${p.percent.toFixed(2)}%"></div></div>
   <div class="player-caption"><span>${esc(label)}</span><span>${Math.round(p.percent)}%</span></div>
  </div>`;
 }).join(''):'<div class="empty-state">'+(state.players.length?'Nenhum participante encontrado.':'Importe a planilha para acompanhar cada cartela automaticamente.')+'</div>';
}
function renderFullscreenOverview(scores){
 $('fsPlayersCount').textContent=`${state.players.length} ${state.players.length===1?'participante':'participantes'}`;
 $('fsHistoryCount').textContent=`${state.draws.length} ${state.draws.length===1?'pedra':'pedras'}`;
 $('fsPlayersList').innerHTML=scores.length?scores.map(p=>{
  const extra=p.complete?`Concluída no ${p.finishedAt}º sorteio`:
   p.unknown.length?`${p.unknown.length} pedra(s) fora da matriz`:`${Math.round(p.percent)}% preenchida`;
  return `<button class="fs-player ${p.complete?'winner':''}" type="button" data-fs-player="${p.index}" aria-label="Abrir cartela de ${esc(p.name)}">
   <span class="fs-player-header"><span class="fs-player-label"><span class="fs-rank">${p.rank}º</span><strong>${esc(p.name)}</strong></span><b>${p.matched}/${p.total}</b></span>
   <span class="fs-progress-track"><span class="fs-progress-bar" style="width:${p.percent.toFixed(2)}%"></span></span>
   <span class="fs-player-footer">${esc(extra)}</span>
  </button>`;
 }).join(''):'<p class="fs-empty">Carregue as cartelas dos alunos no painel normal antes de entrar em tela cheia.</p>';
 const itemMap=new Map(state.items.map(x=>[x.id,x]));
 $('fsHistoryList').innerHTML=state.draws.length?state.draws.map((id,i)=>({id,i})).reverse().map(({id,i})=>{
  const item=itemMap.get(id);if(!item)return '';
  return `<div class="fs-history-item ${i===state.draws.length-1?'is-latest':''}"><span>${esc(item.text)}</span><b>${String(i+1).padStart(2,'0')}ª</b></div>`;
 }).join(''):'<p class="fs-empty">Nenhuma pedra sorteada até o momento.</p>';
 if(!$('fsDetail').hidden){
  const index=Number($('fsDetail').dataset.playerIndex);
  if(state.players[index])showFullscreenPlayer(index);
  else showFullscreenOverviewPage();
 }
}
function showFullscreenOverviewPage(){
 $('fsDetail').hidden=true;
 $('fsOverviewGrid').hidden=false;
}
function showFullscreenPlayer(index){
 const p=state.players[index];if(!p)return;
 const ids=new Map(state.items.map(it=>[L.normalize(it.text),it.id]));
 const drawn=new Set(state.draws),last=state.draws.at(-1);
 const score=L.computeScores(state.items,state.draws,[p])[0];
 $('fsDetailName').textContent=p.name;
 $('fsDetailProgress').textContent=`${score.matched}/${score.total} · ${Math.round(score.percent)}%`;
 const stones=p.items.map(value=>{
  const id=ids.get(L.normalize(value));const unknown=!id,matched=drawn.has(id);
  return `<div class="fs-detail-stone ${unknown?'unknown':id===last?'is-last':matched?'matched':''}" title="${esc(value)}">${esc(value)}</div>`;
 });
 const slots=Math.max(state.cardRows*state.cardCols,p.items.length);
 while(stones.length<slots)stones.push('<div class="fs-detail-stone is-empty" aria-hidden="true"></div>');
 const grid=$('fsDetailGrid');
 grid.style.gridTemplateColumns=`repeat(${state.cardCols}, minmax(0,1fr))`;
 grid.innerHTML=stones.join('');
 $('fsDetail').dataset.playerIndex=index;
 $('fsDetail').hidden=false;
 $('fsOverviewGrid').hidden=true;
 requestAnimationFrame(fitFullscreenDetailText);
}
function fitFullscreenDetailText(){
 if(!measure)return;
 $('fsDetailGrid').querySelectorAll('.fs-detail-stone:not(.is-empty)').forEach(el=>{
  const width=Math.max(20,el.clientWidth-20),height=Math.max(18,el.clientHeight-16);
  let lo=7,hi=Math.min(29,Math.round(width/5)+11);
  // Evita deixar a última letra isolada quando um único termo couber com fonte menor.
  if(!/\s/.test(el.textContent.trim())){
   while(hi>lo){measure.font=`800 ${hi}px system-ui`;if(measure.measureText(el.textContent).width<=width)break;hi--;}
  }
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);measure.font=`800 ${mid}px system-ui`;
   if(estimateLines(measure,el.textContent,width)*mid*1.12<=height&&fitsLongestWord(measure,el.textContent,width))lo=mid;
   else hi=mid-1;
  }
  el.style.fontSize=lo+'px';
 });
}
function closeFsOverview(){
 $('fsOverlay').hidden=true;
 showFullscreenOverviewPage();
 requestAnimationFrame(fitStoneText);
}
function selectMatrixSheet(sheets){return sheets.find(s=>/^(matriz|pedras|movimentos|itens)/i.test(L.normalize(s.name)))||sheets[0]}
function changeMatrix(rows,mode){
 const cleaned=L.tidyRows(rows);
 const data=cleaned.length&&L.inferMatrixMode(cleaned)!=='individual'&&/^pedra|^movimento|^item|^valor|^numero/i.test(L.normalize(cleaned[0][0]))?cleaned.slice(1):cleaned;
 const effective=data.length?data:cleaned;
 const items=L.groupsToItems(effective,mode);
 if(state.draws.length&&!confirm('Carregar outra matriz apaga o histórico de sorteios atual. Deseja continuar?'))return false;
 state.sourceRows=effective;state.mode=mode;state.items=items;state.draws=[];state.queue=[];
 const originalCols=Math.max(1,...effective.map(r=>r.filter(Boolean).length));
 state.gridCols=originalCols===1?Math.min(10,Math.max(3,Math.ceil(Math.sqrt(items.length)))):Math.min(20,originalCols);
 if(items.length<state.gridCols)state.gridCols=items.length;
 state.autoLayout=true;state.layoutMode='together';state.layoutSeed=(Math.floor(Math.random()*4294967296)>>>0)||1;state.gridRows=Math.ceil(items.length/state.gridCols);
 render();
 return true;
}
// V9.1 — Importação orientada. Um arquivo completo (Matriz + Dicionário +
// Digitação) pode ser enviado em qualquer campo; arquivos apenas com cartelas
// não substituem indevidamente a matriz.
function isParticipantsOnly(sheets){
 const hasDictionary=sheets.some(x=>L.normalize(x.name)==='dicionario');
 const hasMatrix=sheets.some(x=>/^(matriz|pedras|itens|movimentos)$/i.test(L.normalize(x.name)));
 if(hasDictionary||hasMatrix)return false;
 return sheets.some(sheet=>{
  const top=L.tidyRows(sheet.rows)[0]||[];
  const header=top.map(L.normalize);
  return header.some(x=>['participante','participantes','aluno','aluna','nome','estudante','jogador'].includes(x))&&
    header.some(x=>x.startsWith('pedra')||x.startsWith('codigo')||x==='item');
 }) || sheets.some(x=>/^(cartelas|cartelas dos alunos|participantes|digitacao)$/i.test(L.normalize(x.name)));
}
function mismatchedCards(players,items){
 const keys=new Set(items.map(it=>L.normalize(it.text)));
 return [...new Set(players.flatMap(p=>p.items.filter(text=>!keys.has(L.normalize(text)))))];
}
function uploadStatus(kind,text,state='busy'){
 const note=$(kind==='matrix'?'matrixNote':'playersNote');
 const studio=$(kind==='matrix'?'mgMatrixDrop':'mgPlayersDrop');
 const zone=$(kind==='matrix'?'mgMatrixNote':'mgPlayersNote');
 note.textContent=text;
 if(zone)zone.textContent=text;
 if(studio)studio.dataset.importState=state;
}
function uploadError(kind,file,error){
 const message=(error?.message||'Não foi possível interpretar o arquivo.').trim();
 uploadStatus(kind,`✕ ${file?.name||'Arquivo'} — ${message}`,'error');
 notify(message,true);
}
async function applyUploadedMatrix(file,sheets){
 const flex=L.readFlexibleWorkbook(sheets);
 if(!flex&&isParticipantsOnly(sheets)){
  // Este arquivo pode ser um CSV ou um XLSX com cartelas, não a matriz.
  const players=L.parsePlayers(sheets,state.items);
  const unknown=mismatchedCards(players,state.items);
  if(unknown.length){
   throw new Error(`Este arquivo contém cartelas dos alunos, não a matriz. Importe primeiro a matriz de estados e capitais e depois as cartelas no campo “Participantes”. Exemplos de pedras fora da matriz atual: ${unknown.slice(0,3).join(', ')}.`);
  }
  if(!players.length)throw new Error('Este arquivo contém cartelas sem participantes preenchidos.');
  if(state.players.length&&!confirm('O arquivo contém cartelas, não a matriz. Substituir os participantes atuais?'))return false;
  state.players=players;render();
  uploadStatus('players',`✓ ${file.name} · ${players.length} cartelas reconhecidas`,'ok');
  uploadStatus('matrix',`ⓘ Arquivo de cartelas reconhecido. A matriz atual foi mantida.`,'ok');
  notify(`${players.length} cartelas importadas. A matriz existente foi preservada.`);
  renderManagement();return true;
 }
 const sheet=flex?null:selectMatrixSheet(sheets);
 const rows=flex?flex.sourceRows:sheet.rows;
 const suggestedMode=flex?flex.mode:L.inferMatrixMode(rows);
 const tentativeItems=flex?flex.items:L.groupsToItems(rows,suggestedMode);
 const coded=flex?flex.players:(L.hasCodedCards(sheets)?L.parsePlayers(sheets,tentativeItems):null);
 if(!changeMatrix(rows,suggestedMode))return false;
 if(coded!==null){
  state.players=coded;
  uploadStatus('players',`✓ ${coded.length} cartelas sincronizadas pelo arquivo da matriz`,'ok');
  render();
 }else if(state.players.length){
  // Não transferir cartelas de uma matriz anterior sem verificar as pedras.
  const unknown=mismatchedCards(state.players,state.items);
  if(unknown.length){state.players=[];uploadStatus('players',`ⓘ Participantes anteriores desvinculados: a nova matriz não contém as mesmas pedras.`,'idle');render();}
 }
 uploadStatus('matrix',`✓ ${file.name} · ${state.items.length} pedras · formato validado${/\.xlsm$/i.test(file.name)?' · sem execução de macros':''}`,'ok');
 notify(`Matriz importada: ${state.items.length} pedras.${coded!==null?' '+coded.length+' cartelas sincronizadas.':''}`);
 renderManagement();return true;
}
async function uploadMatrix(file){
 if(!file)return;
 uploadStatus('matrix',`Lendo ${file.name} (${Math.max(1,Math.ceil(file.size/1024))} KB)...`,'busy');
 try{const sheets=await L.parseFile(file);await applyUploadedMatrix(file,sheets)}
 catch(e){uploadError('matrix',file,e)}
 finally{$('matrixFile').value=''}
}
async function uploadPlayers(file){
 if(!file)return;
 uploadStatus('players',`Lendo ${file.name} (${Math.max(1,Math.ceil(file.size/1024))} KB)...`,'busy');
 try{
  const sheets=await L.parseFile(file);
  const full=L.readFlexibleWorkbook(sheets);
  if(full){
   // Arquivo com Dicionário e Digitação: evita erro por matriz prévia
   // diferente (por exemplo, conteúdo de História da Arte carregado antes).
   await applyUploadedMatrix(file,sheets);
   uploadStatus('players',`✓ ${file.name} · matriz e ${full.players.length} cartelas sincronizadas`,'ok');
   renderManagement();return;
  }
  const players=L.parsePlayers(sheets,state.items);
  if(!players.length)throw new Error('A planilha ainda não contém cartelas preenchidas. Digite os códigos e importe novamente.');
  const wrong=mismatchedCards(players,state.items);
  if(wrong.length)throw new Error(`Estas cartelas não correspondem à matriz atual. Primeiro carregue a matriz do mesmo conteúdo. Exemplos não encontrados: ${wrong.slice(0,4).join(', ')}.`);
  if(state.players.length&&!confirm('Substituir a lista atual de participantes pelas cartelas importadas?'))return;
  state.players=players;render();
  uploadStatus('players',`✓ ${file.name} · ${players.length} participantes · dados conferidos`,'ok');
  notify(`Importadas ${players.length} cartelas. Todas as pedras correspondem à matriz.`);
  renderManagement();
 }catch(e){uploadError('players',file,e)}
 finally{$('playersFile').value=''}
}
// V3: só anuncia as cartelas completadas NESTA pedra. Empates entram no mesmo aviso.
function announceWinners(winners){
 if(!winners.length)return;
 const multiple=winners.length>1;
 const summary=multiple
  ?`${winners.length} participantes completaram suas cartelas no mesmo sorteio!`
  :'Uma cartela foi completada!';
 const last=state.items.find(it=>it.id===state.draws.at(-1));
 const lastText=last?.text||'—';
 const lines=winners.map(p=>`<div class="win-person"><span class="win-position">${p.rank}º</span><span class="win-person-info"><strong class="win-person-name">${esc(p.name)}</strong><span class="win-person-desc">Cartela completa · ${p.matched}/${p.total} acertos</span></span><span class="win-check" aria-hidden="true">✓</span></div>`).join('');
 for(const prefix of ['', 'fs']){
  const root=$(prefix?'fsWinNotice':'winNotice');
  $(prefix?'fsWinSummary':'winSummary').textContent=summary;
  $(prefix?'fsWinPeople':'winPeople').innerHTML=lines;
  $(prefix?'fsWinContext':'winContext').textContent=`${state.draws.length}ª pedra sorteada: ${lastText}`;
  root.hidden=prefix?! (document.fullscreenElement===$('presentation')):(document.fullscreenElement===$('presentation'));
 }
 $('winAnnouncer').textContent=`Bingo! ${winners.map(p=>p.rank+'º lugar: '+p.name).join('; ')}. ${summary}`;
 // Destaca o aviso na própria tela cheia, sem chamar exitFullscreen().
 const isFs=document.fullscreenElement===$('presentation');
 (isFs?$('fsWinClose'):$('winClose')).focus({preventScroll:true});
}
function closeWinnerNotice(){
 const wasFs=!$('fsWinNotice').hidden;
 const wasNormal=!$('winNotice').hidden;
 $('fsWinNotice').hidden=true;$('winNotice').hidden=true;
 if(wasFs&&document.fullscreenElement===$('presentation'))$('fsDraw').focus({preventScroll:true});
 else if(wasNormal)$('btnDraw').focus({preventScroll:true});
}
function showWinnerResults(){
 const isFs=document.fullscreenElement===$('presentation');
 closeWinnerNotice();
 if(isFs){
  showFullscreenOverviewPage();$('fsOverlay').hidden=false;
  renderFullscreenOverview(L.computeScores(state.items,state.draws,state.players));
  $('fsCloseOverview').focus({preventScroll:true});
 }else{
  $('playerSearch').value='';renderPlayers(L.computeScores(state.items,state.draws,state.players));
  $('playersList').scrollIntoView({block:'center',behavior:'smooth'});
 }
}
function handleDraw(){
 const next=L.takeDraw(state);if(!next)return notify('Todas as pedras já foram sorteadas.');
 state.draws.push(next.id);state.queue=next.queue;render();
 const newWinners=L.computeScores(state.items,state.draws,state.players)
  .filter(p=>p.complete&&p.finishedAt===state.draws.length);
 if(newWinners.length)announceWinners(newWinners);
}
function handleRestart(){if(!state.draws.length){notify('Ainda não há pedras sorteadas.');return}
 if(!confirm('Reiniciar todos os sorteios? A matriz e as cartelas dos alunos serão mantidas.'))return;
 state.draws=[];state.queue=[];closeWinnerNotice();render();notify('Sorteios reiniciados. Participantes preservados.');}
function download(name,text,mime){
 const blob=new Blob([text],{type:mime||'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function matrixCSV(){return L.makeCSV(state.sourceRows)}
function sampleCSV(){
 const items=state.items.map(i=>i.text);
 const limit=Math.min(20,items.length);
 const rows=[['Participante',...Array.from({length:limit},(_,i)=>`Pedra ${i+1}`)]];
 for(let p=1;p<=10;p++){
  // distribuição rotativa, garantindo valores distintos por participante
  const sequence=[...items];const rotate=(p*3)%sequence.length;
  rows.push([`Aluno ${String(p).padStart(2,'0')}`,...sequence.slice(rotate).concat(sequence.slice(0,rotate)).slice(0,limit)]);
 }
 return L.makeCSV(rows);
}
function reportCSV(){
 const scores=L.computeScores(state.items,state.draws,state.players);
 return L.makeCSV([['Classificação','Participante','Acertos','Total','Percentual','Completa','Sorteio da conclusão','Itens não reconhecidos'],
  ...scores.map(p=>[p.rank+'º',p.name,p.matched,p.total,Math.round(p.percent)+'%',p.complete?'Sim':'Não',p.finishedAt||'',p.unknown.join(' | ')])]);
}
function showPlayer(index){
 const p=state.players[index];if(!p)return;
 const ids=new Map(state.items.map(it=>[L.normalize(it.text),it.id]));
 const drawn=new Set(state.draws),last=state.draws.at(-1);
 const score=L.computeScores(state.items,state.draws,[p])[0];
 $('dialogTitle').textContent=p.name;
 const stones=p.items.map(value=>{
  const id=ids.get(L.normalize(value));const match=drawn.has(id),unknown=!id;
  return `<div class="detail-item ${unknown?'unknown':id===last?'last':match?'matched':''}" title="${esc(value)}">${esc(value)}</div>`;
 });
 const slots=Math.max(state.cardRows*state.cardCols,p.items.length);
 while(stones.length<slots)stones.push('<div class="detail-item detail-empty" aria-hidden="true"></div>');
 $('dialogBody').innerHTML=`<div class="modal-body"><div class="detail-stats"><span>Acertos: <strong>${score.matched}/${score.total}</strong></span><span>Progresso: <strong>${Math.round(score.percent)}%</strong></span><span>Concluída: <strong>${score.complete?'SIM':'NÃO'}</strong></span></div><div class="detail-grid" style="grid-template-columns:repeat(${state.cardCols},minmax(0,1fr))">${stones.join('')}</div><p class="detail-note">Azul: ainda não sorteada · Verde: sorteada · Amarelo: última pedra · Vermelho: pedra não encontrada na matriz. As correspondências ignoram maiúsculas, acentos e espaços extras.</p></div>`;
 $('playerDialog').showModal();
 requestAnimationFrame(fitDetailText);
}
function fitDetailText(){
 const labels=$('dialogBody').querySelectorAll('.detail-item:not(.detail-empty)');
 labels.forEach(el=>{
  const width=Math.max(20,el.clientWidth-14);
  measure.font='750 10px system-ui';
  el.style.minHeight=Math.max(58,Math.ceil(estimateLines(measure,el.textContent,width)*11+18))+'px';
  const height=el.clientHeight-17;
  let lo=7,hi=15;
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);measure.font=`750 ${mid}px system-ui`;
   if(estimateLines(measure,el.textContent,width)*mid*1.15<=height&&fitsLongestWord(measure,el.textContent,width))lo=mid;else hi=mid-1;
  }
  el.style.fontSize=lo+'px';
 });
}

// V8: estúdio fullscreen de upload e formatação; compartilha state com o jogo.
let managementTab='matrix',managementSelectedPlayer=0;
function managementOpen(){return document.fullscreenElement===$('managementFullscreen')||$('managementFullscreen').classList.contains('mg-window')}
function managementChangeTab(tab){
 managementTab=tab==='players'?'players':'matrix';
 for(const name of ['matrix','players']){
  $('mgPage'+(name==='matrix'?'Matrix':'Players')).hidden=managementTab!==name;
  const b=$('mgTab'+(name==='matrix'?'Matrix':'Players'));
  b.classList.toggle('active',managementTab===name);b.setAttribute('aria-selected',String(managementTab===name));
 }
 renderManagement();
}
async function openManagement(tab){
 managementChangeTab(tab);
 const root=$('managementFullscreen');root.setAttribute('aria-hidden','false');
 if(document.fullscreenElement===$('presentation'))await document.exitFullscreen();
 try{
  if(root.requestFullscreen)await root.requestFullscreen();else throw new Error('Fullscreen não disponível');
 }catch(e){
  // Em iOS e alguns contextos embutidos, usa uma tela de gerenciamento ampliada.
  root.classList.add('mg-window');
 }
 renderManagement();
 $('mgExit').focus({preventScroll:true});
}
async function closeManagement(){
 const root=$('managementFullscreen');
 if(document.fullscreenElement===root){await document.exitFullscreen()}
 root.classList.remove('mg-window');root.setAttribute('aria-hidden','true');
 $('mgMessage').hidden=true;
}
function managementLayoutText(){
 const slots=matrixVisualSlots().length,capacity=state.gridCols*state.gridRows;
 const base=`${state.gridRows} × ${state.gridCols} · ${capacity} posições · ${state.items.length} pedras`;
 const padding=slots-state.items.length;
 return base+(padding>0?` · ${padding} espaço(s) de alinhamento`: '');
}
function renderManagement(scores){
 if(!managementOpen())return;
 const s=scores||L.computeScores(state.items,state.draws,state.players);
 $('mgTotal').textContent=state.items.length;
 $('mgPlayers').textContent=state.players.length;
 $('mgDrawn').textContent=state.draws.length;
 $('mgCardsValid').textContent=s.filter(p=>!p.unknown.length).length;
 $('mgCardsWinners').textContent=s.filter(p=>p.complete).length;
 $('mgLiveStatus').innerHTML='<i></i> Sessão sincronizada';
 $('mgMatrixNote').textContent=$('matrixNote').textContent;
 if(state.players.length && !$('playersNote').textContent.startsWith('✓')){
  $('playersNote').textContent=`✓ ${state.players.length} cartelas carregadas e sincronizadas com a matriz`;
 }
 $('mgPlayersNote').textContent=$('playersNote').textContent;
 $('mgRows').value=state.gridRows;$('mgCols').value=state.gridCols;$('mgAuto').checked=state.autoLayout;
 $('mgCardRows').value=state.cardRows;$('mgCardCols').value=state.cardCols;$('mgCardAuto').checked=state.cardAuto;
 $('mgDrawMode').value=state.mode;
 $('mgLayoutMode').innerHTML=$('layoutMode').innerHTML;
 $('mgLayoutMode').value=state.layoutMode;
 $('mgReshuffle').hidden=state.layoutMode!=='shuffled';
 const groupSize=maximumGroupSize();
 const hasGroups=state.mode==='groups'&&groupSize>1;
 $('mgDrawExplain').textContent=hasGroups?
  (groupSize>=3?'O sistema escolhe um trio: no 1º clique sai a primeira palavra; nos cliques seguintes saem a segunda e a terceira. Só depois começa outro grupo. Ex.: pedir → peço → pedi.':'O sistema escolhe um par: no 1º clique sai a primeira palavra; no próximo clique sai a segunda. Só depois começa outro par. Ex.: Paraná → Curitiba.'):
  (state.mode==='groups'?'Cada linha tem apenas uma pedra; por isso cada clique sorteia um novo item.':'A cada clique, o bingo escolhe uma pedra que ainda não saiu. Não precisa respeitar pares nem trios. Ideal para números ou nomes avulsos.');
 $('mgLayoutExplain').textContent=state.layoutMode==='shuffled'?
  'As pedras aparecem em lugares diferentes da matriz. Isso não muda a sequência escolhida acima, nem apaga os sorteios anteriores.':
  state.layoutMode==='two'?
  'Nos trios, duas palavras ficam lado a lado e a terceira aparece em outro lugar. As três continuam participando normalmente do sorteio.':
  groupSize>=3?'As três palavras de cada trio aparecem juntas na matriz, facilitando a leitura.':
  groupSize===2?'As duas palavras de cada par aparecem juntas na matriz, facilitando a associação.':
  'Os itens aparecem na ordem da planilha. O sorteio segue a regra escolhida acima.';
 $('mgMatrixMeta').textContent=$('matrixNote').textContent;
 $('mgMatrixDimension').textContent=`${state.gridRows} × ${state.gridCols}`;
 $('mgMatrixFooter').textContent=`${state.draws.length} / ${state.items.length} sorteadas`;
 const layout=matrixVisualSlots(),space=layout.length-state.items.length;
 $('mgCapacityNote').textContent=managementLayoutText()+
  (state.autoLayout?' · linhas automáticas':space>0?' · pares/trios preservados':' · formato manual');
 $('mgCardCapacity').textContent=`${state.cardRows} × ${state.cardCols} · ${state.cardRows*state.cardCols} posições · ${state.cardAuto?'ajuste automático':'configuração manual'}`;
 $('mgCardsDimension').textContent=`${state.cardRows} × ${state.cardCols}`;
 document.querySelectorAll('[data-mg-size]').forEach(b=>b.classList.toggle('active',b.dataset.mgSize===`${state.gridRows}x${state.gridCols}`));
 document.querySelectorAll('[data-mg-card-size]').forEach(b=>b.classList.toggle('active',b.dataset.mgCardSize===`${state.cardRows}x${state.cardCols}`));
 const ids=new Map(state.items.map((it,i)=>[it.id,{item:it,i:i+1}]));
 const drawn=new Set(state.draws),last=state.draws.at(-1),capacity=state.gridRows*state.gridCols;
 $('mgMatrixGrid').style.gridTemplateColumns=`repeat(${state.gridCols},minmax(0,1fr))`;
 $('mgMatrixGrid').innerHTML=Array.from({length:capacity},(_,i)=>{
  const it=ids.get(layout[i]);if(!it)return '<div class="mg-stone is-empty" aria-hidden="true"></div>';
  const c=it.item.id===last?'is-last':drawn.has(it.item.id)?'is-drawn':'';
  return `<div class="mg-stone ${c}" title="${esc(it.item.text)}"><span class="mg-stone-index">${String(it.i).padStart(2,'0')}</span>${esc(it.item.text)}</div>`;
 }).join('');
 $('mgStudentsList').innerHTML=s.filter(p=>L.normalize(p.name).includes(L.normalize($('mgStudentSearch').value))).map(p=>
  `<button type="button" class="mg-student-btn ${managementSelectedPlayer===p.index?'active':''} ${p.complete?'is-winner':''}" data-mg-person="${p.index}"><span>${esc(p.name)}</span><span class="mg-person-count">${p.matched}/${p.total}</span></button>`
 ).join('')||'<p class="mg-empty">Nenhum estudante encontrado. Importe a planilha de cartelas ou limpe a busca.</p>';
 if(!state.players[managementSelectedPlayer])managementSelectedPlayer=0;
 const player=state.players[managementSelectedPlayer];
 if(!player){
  $('mgStudentName').textContent='Nenhum participante';$('mgStudentScore').textContent='—';
  $('mgStudentGrid').innerHTML='<p class="mg-empty">Importe as cartelas para visualizar o preenchimento dos alunos.</p>';
  $('mgStudentFooter').textContent='Azul: disponível · Verde: sorteada · Amarelo: última sorteada.';
 }else{
  const score=s.find(x=>x.index===managementSelectedPlayer);
  $('mgStudentName').textContent=player.name;
  $('mgStudentScore').textContent=score?`${score.matched}/${score.total}`:'—';
  const lookup=new Map(state.items.map(x=>[L.normalize(x.text),x.id]));
  const cells=player.items.map(value=>{
   const id=lookup.get(L.normalize(value));const cls=!id?'is-unknown':id===last?'is-last':drawn.has(id)?'is-drawn':'';
   return `<div class="mg-card-stone ${cls}" title="${esc(value)}">${esc(value)}</div>`;
  });
  const count=Math.max(player.items.length,state.cardCols*state.cardRows);
  while(cells.length<count)cells.push('<div class="mg-card-stone is-empty" aria-hidden="true"></div>');
  $('mgStudentGrid').style.gridTemplateColumns=`repeat(${state.cardCols},minmax(0,1fr))`;
  $('mgStudentGrid').innerHTML=cells.join('');
  $('mgStudentFooter').textContent=(score?.unknown.length?`${score.unknown.length} pedra(s) não encontrada(s) na matriz · `:'')+
   'Azul: disponível · Verde: sorteada · Amarelo: última sorteada.';
 }
 requestAnimationFrame(fitManagementText);
}
function fitManagementText(){
 if(!managementOpen()||!measure)return;
 for(const id of ['mgMatrixGrid','mgStudentGrid']){
  const root=$(id);root.querySelectorAll(id==='mgMatrixGrid'?'.mg-stone:not(.is-empty)':'.mg-card-stone:not(.is-empty)').forEach(el=>{
   const label=el.childNodes.length===2?el.childNodes[1]?.textContent:el.textContent;
   if(!label)return;
   const width=Math.max(20,el.clientWidth-12),height=Math.max(27,el.clientHeight-15);
   let lo=7,hi=Math.min(19,Math.round(width/5)+5);
   while(lo<hi){const mid=Math.ceil((lo+hi)/2);measure.font=`800 ${mid}px system-ui`;
    if(estimateLines(measure,label,width)*mid*1.13<=height&&fitsLongestWord(measure,label,width))lo=mid;else hi=mid-1;
   }
   el.style.fontSize=lo+'px';
  });
 }
}
function applyManagementMatrixSize(rows,cols,auto=false){
 state.gridCols=Math.max(1,Math.min(20,Number(cols)||1));
 state.gridRows=Math.max(1,Math.min(100,Number(rows)||1));
 state.autoLayout=auto;render();
}
function applyManagementCardSize(rows,cols,auto=false){
 state.cardCols=Math.max(1,Math.min(20,Number(cols)||1));
 state.cardRows=Math.max(1,Math.min(100,Number(rows)||1));
 state.cardAuto=auto;render();
}
function bindManagement(){
 $('btnManageMatrix').addEventListener('click',()=>openManagement('matrix'));
 $('btnManagePlayers').addEventListener('click',()=>openManagement('players'));
 $('mgTabMatrix').addEventListener('click',()=>managementChangeTab('matrix'));
 $('mgTabPlayers').addEventListener('click',()=>managementChangeTab('players'));
 $('mgExit').addEventListener('click',closeManagement);
 $('mgDone').addEventListener('click',closeManagement);
 $('mgMatrixFile').addEventListener('change',async e=>{const file=e.target.files?.[0];if(file)await uploadMatrix(file);e.target.value='';renderManagement()});
 $('mgPlayersFile').addEventListener('change',async e=>{const file=e.target.files?.[0];if(file)await uploadPlayers(file);e.target.value='';renderManagement()});
 for(const [zone,fn] of [['mgMatrixDrop',uploadMatrix],['mgPlayersDrop',uploadPlayers]]){
  $(zone).addEventListener('dragover',e=>{e.preventDefault();$(zone).classList.add('is-over')});
  $(zone).addEventListener('dragleave',()=>$(zone).classList.remove('is-over'));
  $(zone).addEventListener('drop',async e=>{e.preventDefault();$(zone).classList.remove('is-over');const f=e.dataTransfer?.files?.[0];if(f){await fn(f);renderManagement()}});
 }
 $('mgMatrixPresets').addEventListener('click',e=>{
  const b=e.target.closest('[data-mg-size]');if(!b)return;
  const [r,c]=b.dataset.mgSize.split('x').map(Number);applyManagementMatrixSize(r,c);
 });
 $('mgCardPresets').addEventListener('click',e=>{
  const b=e.target.closest('[data-mg-card-size]');if(!b)return;
  const [r,c]=b.dataset.mgCardSize.split('x').map(Number);applyManagementCardSize(r,c);
 });
 for(const id of ['mgRows','mgCols'])$(id).addEventListener('change',()=>applyManagementMatrixSize($('mgRows').value,$('mgCols').value,false));
 $('mgAuto').addEventListener('change',e=>{state.autoLayout=e.target.checked;render()});
 for(const id of ['mgCardRows','mgCardCols'])$(id).addEventListener('change',()=>applyManagementCardSize($('mgCardRows').value,$('mgCardCols').value,false));
 $('mgCardAuto').addEventListener('change',e=>{state.cardAuto=e.target.checked;render()});
 $('mgDrawMode').addEventListener('change',e=>{
  if(state.draws.length&&!confirm('Alterar a regra de sorteio reinicia o histórico. Continuar?')){renderManagement();return}
  state.mode=e.target.value;state.items=L.groupsToItems(state.sourceRows,state.mode);state.draws=[];state.queue=[];render();
 });
 $('mgLayoutMode').addEventListener('change',e=>{state.layoutMode=e.target.value;render()});
 $('mgReshuffle').addEventListener('click',()=>{state.layoutSeed=(Math.floor(Math.random()*4294967296)>>>0)||1;render()});
 $('mgDownloadCards').addEventListener('click',()=>download('modelo_cartelas_alunos.csv',sampleCSV()));
 $('mgStudentSearch').addEventListener('input',()=>renderManagement());
 $('mgStudentsList').addEventListener('click',e=>{const b=e.target.closest('[data-mg-person]');if(b){managementSelectedPlayer=Number(b.dataset.mgPerson);renderManagement()}});
 document.addEventListener('fullscreenchange',()=>{
  const mg=$('managementFullscreen');
  if(document.fullscreenElement!==mg&&!mg.classList.contains('mg-window'))mg.setAttribute('aria-hidden','true');
  renderManagement();
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('managementFullscreen').classList.contains('mg-window'))closeManagement();
 });
 window.addEventListener('resize',()=>{if(managementOpen())requestAnimationFrame(fitManagementText)});
}

function bind(){
 bindManagement();
 for(const name of ['winClose','fsWinClose'])$(name).addEventListener('click',closeWinnerNotice);
 for(const name of ['winResults','fsWinResults'])$(name).addEventListener('click',showWinnerResults);
 // Bloqueia interação com a matriz enquanto o anúncio estiver aberto.
 document.addEventListener('keydown',e=>{
  const current=!$('fsWinNotice').hidden?$('fsWinNotice'):!$('winNotice').hidden?$('winNotice'):null;
  if(!current)return;
  if(e.key==='Escape'){e.preventDefault();closeWinnerNotice();return}
  if(e.key==='Tab'){
   const focusables=[...current.querySelectorAll('button:not([disabled])')];
   const i=focusables.indexOf(document.activeElement);
   if(e.shiftKey&&(i===0||i===-1)){e.preventDefault();focusables.at(-1)?.focus()}
   else if(!e.shiftKey&&(i===focusables.length-1||i===-1)){e.preventDefault();focusables[0]?.focus()}
  }
 },true);
 $('btnDraw').addEventListener('click',handleDraw);
 $('btnRestart').addEventListener('click',handleRestart);
 $('matrixFile').addEventListener('change',e=>{if(e.target.files?.[0])uploadMatrix(e.target.files[0])});
 $('playersFile').addEventListener('change',e=>{if(e.target.files?.[0])uploadPlayers(e.target.files[0])});
 $('layoutMode').addEventListener('change',e=>{
  state.layoutMode=e.target.value;
  // Mudar a organização visual nunca pode reiniciar as pedras sorteadas.
  render();
  notify('Organização da matriz alterada. Histórico e sequência de sorteio preservados.');
 });
 $('btnReshuffle').addEventListener('click',()=>{
  state.layoutSeed=(Math.floor(Math.random()*4294967296)>>>0)||1;
  render();notify('As posições foram reembaralhadas sem alterar o sorteio.');
 });
 $('drawMode').addEventListener('change',e=>{
  if(state.draws.length&&!confirm('Alterar a regra reinicia os sorteios. Deseja continuar?')){e.target.value=state.mode;return}
  state.mode=e.target.value;state.items=L.groupsToItems(state.sourceRows,state.mode);state.draws=[];state.queue=[];render();
 });
 for(const [id,key,min,max] of [['gridRows','gridRows',1,100],['gridCols','gridCols',1,20]]){
  $(''+id).addEventListener('change',e=>{
   state[key]=Math.min(max,Math.max(min,Number(e.target.value)||min));
   if(key==='gridRows')state.autoLayout=false;render();
  });
 }
 $('autoLayout').addEventListener('change',e=>{state.autoLayout=e.target.checked;render()});
 for(const [id,key,min,max] of [['cardRows','cardRows',1,100],['cardCols','cardCols',1,20]]){
  $(id).addEventListener('change',e=>{
   state[key]=Math.min(max,Math.max(min,Number(e.target.value)||min));
   if(key==='cardRows')state.cardAuto=false;adjustCardLayout();setControls();save();
  });
 }
 $('cardAuto').addEventListener('change',e=>{state.cardAuto=e.target.checked;adjustCardLayout();setControls();save()});
 $('btnManual').addEventListener('click',()=>{$('manualBox').hidden=!$('manualBox').hidden});
 $('btnApplyManual').addEventListener('click',()=>{
  const rows=$('manualText').value.split(/\r?\n/).map(s=>s.split(/[;\t]/).map(t=>t.trim())).filter(r=>r.some(Boolean));
  if(!rows.length)return notify('Digite pelo menos uma pedra.',true);
  try{const mode=L.inferMatrixMode(rows);if(changeMatrix(rows,mode)){notify('Matriz manual aplicada.');$('manualBox').hidden=true}}catch(e){notify(e.message,true)}
 });
 $('playerSearch').addEventListener('input',()=>renderPlayers(L.computeScores(state.items,state.draws,state.players)));
 $('playersList').addEventListener('click',e=>{const card=e.target.closest('[data-player]');if(card)showPlayer(Number(card.dataset.player))});
 $('playersList').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const card=e.target.closest('[data-player]');if(card){e.preventDefault();showPlayer(Number(card.dataset.player))}}});
 $('btnCloseDialog').addEventListener('click',()=>$('playerDialog').close());
 $('playerDialog').addEventListener('click',e=>{if(e.target===$('playerDialog'))$('playerDialog').close()});
 $('btnFullscreen').addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('presentation').requestFullscreen()}
  catch(e){notify('Tela cheia não está disponível neste navegador.',true)}
 });
 $('fsDraw').addEventListener('click',handleDraw);
 $('fsOverview').addEventListener('click',()=>{
  showFullscreenOverviewPage();
  $('fsOverlay').hidden=false;
  renderFullscreenOverview(L.computeScores(state.items,state.draws,state.players));
 });
 $('fsCloseOverview').addEventListener('click',closeFsOverview);
 $('fsBackDetail').addEventListener('click',showFullscreenOverviewPage);
 $('fsPlayersList').addEventListener('click',e=>{
  const b=e.target.closest('[data-fs-player]');if(b)showFullscreenPlayer(Number(b.dataset.fsPlayer));
 });
 document.addEventListener('fullscreenchange',()=>{
  const active=document.fullscreenElement===$('presentation');
  // Caso a projeção seja encerrada pelo navegador, não permanece modal inacessível.
  closeWinnerNotice();
  if(!active)closeFsOverview();
  $('btnFullscreen').textContent=active?'⛶ Sair da tela cheia':'⛶ Tela cheia';
  requestAnimationFrame(()=>requestAnimationFrame(fitStoneText));
 });
 $('btnDownloadMatrix').addEventListener('click',()=>download('matriz_bingo.csv',matrixCSV()));
 $('btnSample').addEventListener('click',()=>download('modelo_cartelas_alunos.csv',sampleCSV()));
 $('btnReport').addEventListener('click',()=>{if(!state.players.length)return notify('Importe as cartelas antes de gerar o relatório.',true);download('resultado_bingo.csv',reportCSV())});
 $('btnExport').addEventListener('click',()=>download('sessao_bingo.json',JSON.stringify({version:1,...state},null,2),'application/json'));
 $('fileSession').addEventListener('change',async e=>{
  const f=e.target.files?.[0];if(!f)return;
  try{const imported=validateState(JSON.parse(await f.text()));
   if((state.draws.length||state.players.length)&&!confirm('Importar esta sessão substitui matriz, histórico e participantes. Continuar?'))return;
   state=imported;render();notify('Sessão restaurada com sucesso.');
  }catch(err){notify('Não foi possível abrir a sessão: '+err.message,true)}finally{e.target.value=''}
 });
 let resizeRaf;
 const ro=new ResizeObserver(()=>{cancelAnimationFrame(resizeRaf);resizeRaf=requestAnimationFrame(fitStoneText)});
 ro.observe($('matrixScroll'));ro.observe($('fsMatrixScroll'));
}
loadStored();bind();render();
})();
