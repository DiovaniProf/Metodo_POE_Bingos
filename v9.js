(function(){
'use strict';
const $=id=>document.getElementById(id);
const STORE='bingo_v9_visualizacao';
let mode='professor';
function setMode(next){
 mode=next==='aluno'?'aluno':'professor';
 document.body.classList.toggle('audience-mode',mode==='aluno');
 for(const [id,value] of [['btnModeTeacher','professor'],['btnModeStudent','aluno']]){
  const b=$(id);if(!b)continue;
  b.classList.toggle('active',mode===value);b.setAttribute('aria-pressed',String(mode===value));
 }
 $('matrixModeLabel').textContent=mode==='aluno'?'Modo aluno · foco na cartela':'Modo professor · gerenciamento';
 try{localStorage.setItem(STORE,mode)}catch(e){}
 window.dispatchEvent(new Event('resize'));
}
$('btnModeTeacher').addEventListener('click',()=>setMode('professor'));
$('btnModeStudent').addEventListener('click',()=>setMode('aluno'));
try{setMode(localStorage.getItem(STORE)||'professor')}catch(e){setMode('professor')}
let matrixWarning='',cardWarning='';
function showWarnings(){
 for(const [id,txt] of [['mgMatrixCapacityWarning',matrixWarning],['mgCardCapacityWarning',cardWarning]]){
  const el=$(id);if(!el)continue;el.hidden=!txt;el.textContent=txt;
 }
}
function requestedCapacity(kind){
 const matrix=kind==='matrix';
 const r=Number($(matrix?'mgRows':'mgCardRows').value)||0;
 const c=Number($(matrix?'mgCols':'mgCardCols').value)||0;
 const needed=matrix?Number($('mgTotal').textContent)||0:
  Math.max(0,...Array.from(document.querySelectorAll('.mg-student-btn .mg-person-count')).map(el=>Number(el.textContent.split('/')[1])||0));
 return {r,c,needed};
}
function flagIfExpanded(kind,reqRows,reqCols){
 const r=Number($(kind==='matrix'?'mgRows':'mgCardRows').value)||0;
 const c=Number($(kind==='matrix'?'mgCols':'mgCardCols').value)||0;
 const requested=Number(reqRows)*Number(reqCols);
 if(kind==='matrix'){
  matrixWarning=(requested<Number($('mgTotal').textContent))?`Atenção: ${reqRows} × ${reqCols} tem apenas ${requested} posições. Para preservar todas as pedras, a matriz foi ampliada automaticamente para ${r} × ${c}.`:
   (r>Number(reqRows)?`Mantivemos os pares e trios juntos; por isso, a matriz foi ajustada de ${reqRows} × ${reqCols} para ${r} × ${c}.`: '');
 }else{
  const largest=Math.max(0,...Array.from(document.querySelectorAll('.mg-student-btn .mg-person-count')).map(el=>Number(el.textContent.split('/')[1])||0));
  cardWarning=(largest&&requested<largest)?`A cartela mais longa contém ${largest} pedras. O formato ${reqRows} × ${reqCols} tem ${requested} posições; ajustei automaticamente para ${r} × ${c} para não ocultar nenhuma.`:'';
 }
 showWarnings();
}
const presetMap=[['mgMatrixPresets','mgRows','mgCols','matrix','data-mg-size'],['mgCardPresets','mgCardRows','mgCardCols','card','data-mg-card-size']];
for(const [root,rowsId,colsId,kind,attr] of presetMap){
 const group=$(root);if(!group)continue;
 // Event listener in capture stage, before the app changes the matrix size.
 group.addEventListener('click',e=>{
  const button=e.target.closest('['+attr+']');if(!button)return;
  const [r,c]=button.getAttribute(attr).split('x').map(Number);
  queueMicrotask(()=>setTimeout(()=>flagIfExpanded(kind,r,c),0));
 },true);
 for(const id of [rowsId,colsId])$(id).addEventListener('change',()=>{
  const r=$(rowsId).value,c=$(colsId).value;
  setTimeout(()=>flagIfExpanded(kind,r,c),0);
 },true);
}
function updateStepper(active){
 document.querySelectorAll('.mg-workflow-step').forEach(b=>b.classList.toggle('active',b.dataset.v9Step===active));
}
async function workflow(action){
 updateStepper(action);
 if(action==='importar'||action==='configurar'){
  $('mgTabMatrix').click();
  const el=$(action==='importar'?'mgMatrixDrop':'mgMatrixPresets');
  el?.scrollIntoView({behavior:'smooth',block:'center'});
 }else if(action==='conferir'){
  $('mgTabPlayers').click();
  $('mgStudentsList')?.scrollIntoView({behavior:'smooth',block:'center'});
 }else if(action==='iniciar'||action==='projetar'){
  $('mgDone').click();
  if(action==='projetar'){
   // Browser fullscreen depends on user gesture; fallback leaves projector button accessible.
   setTimeout(()=>$('btnFullscreen').click(),220);
  }else setTimeout(()=>$('btnDraw').focus({preventScroll:false}),170);
 }
}
document.querySelectorAll('.mg-workflow-step').forEach(b=>b.addEventListener('click',()=>workflow(b.dataset.v9Step)));
$('mgTabMatrix').addEventListener('click',()=>updateStepper('configurar'));
$('mgTabPlayers').addEventListener('click',()=>updateStepper('conferir'));
$('btnManageMatrix').addEventListener('click',()=>{matrixWarning='';cardWarning='';updateStepper('importar');showWarnings()});
$('btnManagePlayers').addEventListener('click',()=>{matrixWarning='';cardWarning='';updateStepper('conferir');showWarnings()});
showWarnings();
})();