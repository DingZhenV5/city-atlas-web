;(()=>{
const nav=$('switch'),cb=$('cb'),sec=cb.querySelector('section')
nav.querySelector('[data-mode=poi]').innerHTML=icon('map')+'地图'
$('insights').innerHTML=icon('hex')+'统计图'
$('insights').insertAdjacentHTML('beforebegin','<button id="journey">游览路线</button><button id="analysisNJ" aria-controls="optionsNJ" aria-expanded="false">空间分析 ▾</button>')
$('journey').onclick=()=>guidePanel()
document.body.insertAdjacentHTML('beforeend','<nav class="glass" id="optionsNJ" hidden aria-label="空间分析"></nav>')
const opt=$('optionsNJ'),trigger=$('analysisNJ')
for(const [name,selector] of [['密度山脉','[data-study=hill]'],['景食网络','[data-study=arcs]'],['步行可达','[data-study=walk]'],['六边形集聚','[data-mode=hex]'],['周边景食','[data-mode=pair]'],['框选统计','#quickNJ button:last-child'],['▶ 课堂演示','#brief']]){
 const item=document.createElement('button');item.textContent=name;item.onclick=()=>{hide();document.querySelector(selector).click()};opt.append(item)
}
function hide(){opt.hidden=true;trigger.setAttribute('aria-expanded','false')}
trigger.onclick=()=>{
 if(!opt.hidden)return hide()
 close();if(!sec.hidden)$('cbFold').click()
 opt.hidden=false;trigger.setAttribute('aria-expanded','true')
 const r=trigger.getBoundingClientRect()
 opt.style.left=clamp(r.x+r.width/2-opt.offsetWidth/2,8,innerWidth-opt.offsetWidth-8)+'px'
 opt.style.top=r.bottom+10+'px'
}
document.addEventListener('pointerdown',e=>{if(!opt.contains(e.target)&&!trigger.contains(e.target))hide()},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
window.addEventListener('resize',hide)
const adv=document.createElement('details')
adv.innerHTML='<summary>高级设置与数据来源</summary>'
const front=[sec.firstElementChild,$('times'),$('sights'),$('vista')]
for(const el of [...sec.childNodes])if(!front.includes(el))adv.append(el)
sec.append(...front,adv)
$('cbFold').addEventListener('click',()=>{if(sec.hidden)adv.open=false})
$('day').textContent='更多工具'
$('day').setAttribute('aria-label','更多工具')
$('dataNJ').textContent='恢复点位'
$('cbFold').textContent='看实景 ＋'
$('cbFold').addEventListener('click',()=>{$('cbFold').textContent=sec.hidden?'看实景 ＋':'收起 －'})
$('dataNJ').insertAdjacentHTML('afterend','<button id="clearView">隐藏标注</button>')
$('clearView').onclick=()=>{stop();close();selected=null;$('cbFold').click();document.body.classList.add('pure');dirty=1}
$('backNJ').textContent='返回地图'
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('pure'))$('backNJ').click()})
for(const id of ['riverLens','roofLens'])$(id).addEventListener('click',()=>{if(!sec.hidden)$('cbFold').click()})
})()
