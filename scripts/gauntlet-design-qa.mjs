import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function check(results, id, description, fn) {
  try { const detail = await fn(); results.push({id,description,status:'PASS',detail}); }
  catch(error) { results.push({id,description,status:'FAIL',error:String(error)}); }
}
const geometry = async (page) => page.evaluate(() => {
  const dial=document.querySelector('[data-testid=cycle-dial]');
  const ring=dial.querySelector('.code-red-dial-rings').getBoundingClientRect();
  const cx=ring.left+ring.width/2,cy=ring.top+ring.height/2;
  const safeRadius=ring.width*(72-3.5)/192-3;
  const selectors=['.code-red-dial-cycle-row','[data-testid=cycle-time]','.code-red-dial-caption','[data-testid=completed-cycles]'];
  const bounds=selectors.map(selector=>{
    const el=dial.querySelector(selector),r=el.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(el);
    const text=range.getBoundingClientRect();
    const maxRadius=Math.max(...[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].map(([x,y])=>Math.hypot(x-cx,y-cy)));
    return {selector,text:el.textContent,maxRadius,safeRadius,box:{x:r.x,y:r.y,w:r.width,h:r.height},textFits:text.width<=r.width+1&&text.height<=r.height+1};
  });
  const overlap=bounds.slice(1).some((b,i)=>b.box.y<bounds[i].box.y+bounds[i].box.h-1);
  return {bounds,overlap,diameter:dial.getBoundingClientRect().width};
});
function assertDial(g) {
  assert.ok(g.diameter>=220,'dial diameter '+g.diameter);
  assert.equal(g.overlap,false,'dial content vertical overlap');
  for(const b of g.bounds){assert.ok(b.maxRadius<=b.safeRadius,b.selector+' crosses inner ring '+JSON.stringify(b));assert.ok(b.textFits,b.selector+' text clipping');}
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
      const time=page.getByTestId('cycle-time'),cycle=page.getByTestId('cycle-number'),done=page.getByTestId('completed-cycles');
      const values=[['02:00','Ciclo 1','0 completos'],['01:59','Ciclo 2','1 completos'],['01:36','Ciclo 4','3 completos'],['00:59','Ciclo 9','8 completos'],['00:15','Ciclo 10','9 completos'],['00:10','Ciclo 12','11 completos'],['00:05','Ciclo 20','19 completos'],['00:01','Ciclo 99','98 completos'],['00:00','Ciclo 100','99 completos'],['01:00','Ciclo 999','998 completos']];
      const original=await Promise.all([time.textContent(),cycle.textContent(),done.textContent()]);
      const checks=[];
      try{
        for(const [t,c,d] of values){
          await page.evaluate(({t,c,d})=>{document.querySelector('[data-testid=cycle-time]').textContent=t;document.querySelector('[data-testid=cycle-number]').textContent=c;document.querySelector('[data-testid=completed-cycles]').textContent=d;},{t,c,d});
          const g=await geometry(page);assertDial(g);checks.push({t,c,d,diameter:g.diameter});
        }
      }finally{await page.evaluate(([t,c,d])=>{document.querySelector('[data-testid=cycle-time]').textContent=t;document.querySelector('[data-testid=cycle-number]').textContent=c;document.querySelector('[data-testid=completed-cycles]').textContent=d;},original);}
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
