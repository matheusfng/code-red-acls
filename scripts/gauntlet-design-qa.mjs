import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function check(results, id, description, fn) {
  try { const detail = await fn(); results.push({id,description,status:'PASS',detail}); }
  catch(error) { results.push({id,description,status:'FAIL',error:String(error)}); }
}
// Range bounds measure the full glyph boxes; measure their radial clearance too,
// rather than confusing normal font ascenders/descenders with clipped text.
const geometry = async (page, stress = false) => page.evaluate(stress => {
  const dial=document.querySelector('[data-testid=cycle-dial]');
  const selectors=['.code-red-dial-cycle-row','[data-testid=cycle-time]','.code-red-dial-caption','[data-testid=completed-cycles]'];
  function inspect(){
    const ring=dial.querySelector('.code-red-dial-rings').getBoundingClientRect();
    const cx=ring.left+ring.width/2,cy=ring.top+ring.height/2;
    const safeRadius=ring.width*(72-3.5)/192-3;
    const radial=(r)=>Math.max(...[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].map(([x,y])=>Math.hypot(x-cx,y-cy)));
    const bounds=selectors.map(selector=>{
      const el=dial.querySelector(selector),r=el.getBoundingClientRect(),range=document.createRange();
      range.selectNodeContents(el);
      const text=range.getBoundingClientRect();
      const union={left:Math.min(r.left,text.left),right:Math.max(r.right,text.right),top:Math.min(r.top,text.top),bottom:Math.max(r.bottom,text.bottom)};
      const clipping=[el,...(selector==='.code-red-dial-cycle-row'?[el.querySelector('.code-red-cycle-label')]:[])].some(e=>['hidden','clip','auto','scroll'].includes(getComputedStyle(e).overflowY)||['hidden','clip','auto','scroll'].includes(getComputedStyle(e).overflowX));
      return {selector,text:el.textContent,maxRadius:radial(union),safeRadius,box:union,textFits:!clipping&&text.width<=r.width+2};
    });
    const overlap=bounds.slice(1).some((b,i)=>b.box.top<bounds[i].box.bottom-1);
    const heart=dial.querySelector('[data-testid=cpr-heart]').getBoundingClientRect(),label=dial.querySelector('.code-red-cycle-label').getBoundingClientRect();
    return {bounds,overlap,heartClear:heart.right<=label.left&&radial(heart)<=safeRadius,diameter:dial.getBoundingClientRect().width};
  }
  if(!stress)return inspect();
  const values=[['02:00','Ciclo 1','0 completos'],['01:59','Ciclo 2','1 completos'],['01:36','Ciclo 4','3 completos'],['00:59','Ciclo 9','8 completos'],['00:15','Ciclo 10','9 completos'],['00:10','Ciclo 12','11 completos'],['00:05','Ciclo 20','19 completos'],['00:01','Ciclo 99','98 completos'],['00:00','Ciclo 100','99 completos'],['01:00','Ciclo 999','998 completos']];
  const elements=['cycle-time','cycle-number','completed-cycles'].map(id=>dial.querySelector('[data-testid='+id+']'));
  const textNodes=elements.map(el=>Array.from(el.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE));
  const original=textNodes.map(nodes=>nodes.map(n=>n.nodeValue));
  const checks=[];
  try {
    for(const valuesForState of values){
      textNodes.forEach((nodes,i)=>nodes.forEach((n,j)=>{n.nodeValue=j===0?valuesForState[i]:'';}));
      checks.push({values:valuesForState,...inspect()});
    }
  } finally {textNodes.forEach((nodes,i)=>nodes.forEach((n,j)=>{n.nodeValue=original[i][j];}));}
  return checks;
},stress);
function assertDial(g) {
  assert.ok(g.diameter>=220,'dial diameter '+g.diameter);
  assert.equal(g.overlap,false,'dial content vertical overlap '+JSON.stringify(g.bounds));
  assert.ok(g.heartClear,'heart overlaps cycle label or ring');
  for(const b of g.bounds){assert.ok(b.maxRadius<=b.safeRadius,b.selector+' crosses inner ring '+JSON.stringify(b));assert.ok(b.textFits,b.selector+' clipping '+JSON.stringify(b));}
}
async function elementFit(page,selector,min=0){
  return page.locator(selector+':visible').evaluateAll((els,min)=>els.map(el=>{
    const r=el.getBoundingClientRect(),style=getComputedStyle(el),range=document.createRange();
    range.selectNodeContents(el);
    const text=range.getBoundingClientRect();
    return {label:(el.textContent||'').trim().slice(0,100),w:r.width,h:r.height,font:style.fontSize,fit:el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2&&r.width>=min&&r.height>=min&&text.width<=r.width+2};
  }),min);
}
function assertFit(xs){assert.ok(xs.length>0,'no visible elements checked');assert.deepEqual(xs.filter(x=>!x.fit),[]);}
export async function auditDesign(page,width,stage,results,evidence){
  await page.evaluate(()=>document.fonts.ready);
  if(stage==='initial'){
    await check(results,1,'Cronômetro quadrado e conteúdo dentro do anel',async()=>{const g=await geometry(page);assertDial(g);return g;});
    await check(results,2,'Tipografia carregada e números tabulares',async()=>{
      const data=await page.getByTestId('cycle-time').evaluate(el=>({font:getComputedStyle(el).fontFamily,variant:getComputedStyle(el).fontVariantNumeric,size:parseFloat(getComputedStyle(el).fontSize),loaded:document.fonts.check('700 24px "Source Code Pro"')}));
      assert.match(data.font,/Source Code Pro/);assert.match(data.variant,/tabular-nums/);assert.ok(data.loaded&&data.size>=36);return data;
    });
  }
  if(stage==='command'){
    await check(results,3,'Stress visual de dez estados do relógio',async()=>{
      const checks=await geometry(page,true);
      assert.equal(checks.length,10);
      for(const g of checks)assertDial(g);
      const time=page.getByTestId('cycle-time');
      // Negative control: the test must reject an intentionally oversized numeral.
      try{
        await time.evaluate(el=>el.style.setProperty('font-size','35cqw','important'));
        const bad=await geometry(page);
        assert.throws(()=>assertDial(bad),'oversized text must fail the geometry gate');
      }finally{await time.evaluate(el=>el.style.removeProperty('font-size'));}
      return checks;
    });
    await check(results,4,'Ações de emergência sem corte e alvos de 48px',async()=>{const xs=await elementFit(page,'.code-red-action-grid button',48);assertFit(xs);return xs;});
    await check(results,5,'Telemetria e metadados separados, sem interseção',async()=>{
      const g=await page.evaluate(()=>{const d=document.querySelector('.code-red-precision-dial').getBoundingClientRect(),m=document.querySelector('.code-red-dial-meta').getBoundingClientRect(),s=document.querySelector('.code-red-clock-stats').getBoundingClientRect();return {dialTop:d.top,dialBottom:d.bottom,statsBottom:s.bottom,metaTop:m.top,overflow:document.documentElement.scrollWidth-innerWidth};});
      assert.ok(g.statsBottom<=g.dialTop&&g.dialBottom<=g.metaTop&&g.overflow<=0);return g;
    });
    await check(results,6,'Procedimentos e medicamentos sem truncamento',async()=>{
      const a=await elementFit(page,'.code-red-procedure-buttons button',48),b=await elementFit(page,'.code-red-medication-grid button',48);assertFit(a);assertFit(b);return [...a,...b];
    });
    await check(results,7,'Navegação e área útil sem sobreposição',async()=>{
      await page.evaluate(()=>window.scrollTo(0,0));
      const nav=await elementFit(page,'.code-red-nav button',48);assertFit(nav);
      const info=await page.evaluate(()=>{const n=document.querySelector('.code-red-nav').getBoundingClientRect(),m=document.querySelector('.code-red-view').getBoundingClientRect();return {nav:{left:n.left,right:n.right,top:n.top,bottom:n.bottom},mainLeft:m.left,viewport:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth};});
      assert.ok(info.overflow<=0);if(width===1024)assert.ok(info.mainLeft>=info.nav.right+8);if(width<768)assert.ok(info.nav.bottom<=await page.evaluate(()=>innerHeight)+1);return info;
    });
  }
  if(stage==='timeline')await check(results,8,'Linha do tempo: texto e cartões sem corte',async()=>{const xs=await elementFit(page,'.code-red-event-label');assertFit(xs);return xs;});
  if(stage==='materials')await check(results,9,'Materiais: categorias legíveis e controles de 48px',async()=>{const a=await elementFit(page,'.code-red-categories button',48),b=await elementFit(page,'.code-red-materials li button',48);assertFit(a);assertFit(b);return [...a,...b];});
  if(stage==='reports')await check(results,10,'Resumo e ações de relatório sem truncamento',async()=>{const a=await elementFit(page,'.code-red-session-summary>div'),b=await elementFit(page,'.code-red-report-grid>button',48);assertFit(a);assertFit(b);return [...a,...b];});
  if(stage==='dialog'){
    const xs=await elementFit(page,'.acls-report .code-red-report-grid>button',48);
    const result=results.find(r=>r.id===10);
    try{assertFit(xs);assert.ok(await page.locator('.acls-report pre').evaluate(el=>el.scrollWidth<=el.clientWidth+2));result.dialog=xs;}
    catch(error){result.status='FAIL';result.dialogError=String(error);}
  }
}
export async function finishDesignAudit(results,width,evidence){
  await writeFile(join(evidence,'design-qa-'+width+'.json'),JSON.stringify(results,null,2));
  console.log('DESIGN_QA '+width+' '+JSON.stringify(results.map(({id,status,error,dialogError})=>({id,status,error,dialogError}))));
  assert.equal(results.length,10);assert.deepEqual(results.filter(x=>x.status!=='PASS'),[]);
}
