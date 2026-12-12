import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function auditVisualRounds(page, width, evidence) {
  const plan = JSON.parse(await readFile('docs/visual-rounds.json', 'utf8'));
  const source = await readFile('public/visual-refinement.css','utf8');
  const pieces = source.split(/\/\* GAUNTLET \d{2} — [^*]+\*\//).slice(1);
  assert.equal(pieces.length,20);
  assert.equal(plan.length,20);
  const link=page.locator('#code-red-refinement');
  assert.equal(await link.count(),1);
  const tags=[];
  const outcomes=[];
  const navigate = async (name) => { await page.getByRole('button',{name,exact:true}).click(); };
  try {
    await link.evaluate(e=>{e.disabled=true;});
    for(let i=0;i<plan.length;i++){
      const r=plan[i];
      if(r.id==='17') await navigate('Linha do Tempo');
      if(r.id==='18') await navigate('Comando');
      if(r.id==='19') await navigate('Materiais');
      if(r.id==='20') await navigate('Relatórios');
      const target=page.locator(r.selector + (r.id==='17' ? ':visible' : '')).first();
      const measure=async()=>target.evaluate((e,p)=>({style:getComputedStyle(e).getPropertyValue(p.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())).trim(),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}),r.property);
      const before=await measure();
      tags.push(await page.addStyleTag({content:pieces[i]}));
      const after=await measure();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'overflow in round '+r.id);
      if(r.expected) assert.ok(after.style.includes(r.expected),r.id+' expected '+r.expected+' got '+after.style);
      if(r.id==='05') assert.ok(after.width>=200&&after.width<=300,'dial dimensions');
      if(r.id==='14'&&width===1024) {
        assert.equal(after.style,'fixed');
        const navRight=await page.locator('.code-red-nav').evaluate(e=>e.getBoundingClientRect().right);
        const mainLeft=await page.locator('.code-red-view').evaluate(e=>e.getBoundingClientRect().left);
        assert.ok(mainLeft>=navRight+8,'tablet navigation must not overlap workspace');
      }
      if(r.id==='15'&&width===1024) assert.equal(after.style,'flex');
      if(r.id==='16'&&width===1440) assert.equal(after.style,'16px');
      await page.screenshot({path:join(evidence,'visual-'+width+'-round-'+r.id+'.png')});
      outcomes.push({id:r.id,title:r.title,before,after,result:'PASS'});
    }
  } catch(error) {
    outcomes.push({result:'FAIL',error:String(error)});
    throw error;
  } finally {
    for(const tag of tags) await tag.evaluate(e=>e.remove()).catch(()=>{});
    await link.evaluate(e=>{e.disabled=false;});
    await navigate('Comando');
    await writeFile(join(evidence,'visual-rounds-'+width+'.json'),JSON.stringify(outcomes,null,2));
  }
  assert.equal(outcomes.length,20);
  // Verify the real final stylesheet, not only injected candidate CSS.
  assert.equal(await page.locator('.code-red-shock').evaluate(e=>getComputedStyle(e).minHeight),'52px');
}
