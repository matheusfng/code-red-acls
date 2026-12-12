import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { auditDesign, finishDesignAudit } from './gauntlet-design-qa.mjs';
const require = createRequire(join(process.env.GAUNTLET_DEPS, 'package.json'));
const { chromium } = require('playwright');
const axe = require('axe-core');
const base = 'http://127.0.0.1:4173/';
const evidence = 'gauntlet-evidence';
await mkdir(evidence, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: width === 320 ? 568 : width === 390 ? 844 : width === 1024 ? 768 : 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    const design = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.__feedbackURL = ''; window.open = (url) => { window.__feedbackURL = String(url); return null; }; });
    try {
      await page.goto(base);
      await page.getByRole('heading', { name: /Code Red/ }).first().waitFor();
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await page.reload();
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      await context.setOffline(true);
      await page.reload();
      await page.getByRole('heading', { name: /Code Red/ }).first().waitFor();
      await context.setOffline(false);
      await page.evaluate(() => document.fonts.ready);
      await auditDesign(page, width, 'initial', design, evidence);
      await page.screenshot({ path: join(evidence, 'initial-' + width + '.png'), fullPage: true });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'initial horizontal overflow');
      await page.evaluate(axe.source);
      const scan = await page.evaluate(async () => window.axe.run({runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
      await writeFile(join(evidence, 'axe-' + width + '.json'), JSON.stringify(scan.violations.map(({id,impact,nodes}) => ({id,impact,nodes:nodes.map(({target,failureSummary}) => ({target,failureSummary}))})), null, 2));
      await page.getByRole('button', { name: 'Enviar feedback' }).click();
      await page.getByLabel('Nome (opcional)').fill('Pessoa Sintética');
      await page.getByLabel('Email (opcional)').fill('synthetic@example.invalid');
      await page.getByLabel('Mensagem').fill('Teste sintético de privacidade');
      await page.getByRole('button', { name: 'Enviar pelo GitHub' }).click();
      const url = new URL(await page.evaluate(() => window.__feedbackURL));
      assert.equal(url.hostname, 'github.com');
      assert.doesNotMatch(url.searchParams.get('body'), /synthetic@example|Pessoa Sintética/);
      assert.doesNotMatch(url.searchParams.get('title'), /Pessoa Sintética/);
      await page.getByRole('button', { name: 'FV/TV sem pulso' }).click();
      assert.equal(await page.getByRole('button', { name: 'Enviar feedback' }).isDisabled(), true);
      await page.getByText('Circunstâncias especiais — não usar de rotina na PCR', { exact: true }).waitFor();
      await page.getByRole('button', { name: /^Adrenalina/ }).click();
      await page.getByRole('button', { name: /^Choque — registrar desfibrilação/ }).click();
      if(width===1024){
        const navRight=await page.locator('.code-red-nav').evaluate(e=>e.getBoundingClientRect().right);
        const mainLeft=await page.locator('.code-red-view').evaluate(e=>e.getBoundingClientRect().left);
        assert.ok(mainLeft>=navRight+8,'final tablet sidebar overlaps workspace');
      }
      await page.getByRole('button', { name: 'Intubação orotraqueal', exact:true }).click();
      await page.getByRole('button', { name: 'Acesso intraósseo', exact:true }).click();
      await page.getByRole('button', { name: 'BPM', exact:true }).click();
      await page.getByRole('button', { name: 'Registrar amiodarona' }).click();
      await page.getByRole('button', { name: 'Pausar compressões' }).click();
      assert.equal(await page.getByTestId('cpr-heart').evaluate(e => e.classList.contains('cpr-heart')), false);
      await page.getByText('Abrindo o GitHub', { exact:true }).waitFor({ state:'hidden' });
      const medNamesFit = await page.getByTestId('medication-name').evaluateAll(nodes => nodes.every(e => e.getBoundingClientRect().height <= parseFloat(getComputedStyle(e).lineHeight) + 1));
      assert.equal(medNamesFit,true,'medication names must fit on one line');
      if (width >= 1240) {
        const history = page.locator('aside').getByRole('region',{name:'Histórico de eventos registrados'});
        assert.equal(await history.getAttribute('tabindex'),'0');
        await history.focus();
        assert.equal(await history.evaluate(el=>el===document.activeElement),true,'event history keyboard focus');
        const canScroll = await history.evaluate(el=>el.scrollHeight>el.clientHeight);
        if (canScroll) {
          await history.press('Home');
          await page.waitForFunction(()=>document.activeElement.scrollTop===0);
          await history.press('End');
          await page.waitForFunction(()=>document.activeElement.scrollTop>0);
        }
        await history.blur();
      }
      await page.evaluate(axe.source);
      const activeScan = await page.evaluate(async () => window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
      await writeFile(join(evidence,'axe-session-'+width+'.json'),JSON.stringify(activeScan.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),null,2));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true,'active horizontal overflow');
      await auditDesign(page, width, 'command', design, evidence);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.screenshot({ path: join(evidence, 'session-' + width + '.png'), fullPage: false });
      await page.getByRole('button',{name:'Linha do Tempo',exact:true}).click();
      await auditDesign(page, width, 'timeline', design, evidence);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.screenshot({path:join(evidence,'timeline-'+width+'.png'),fullPage:false});
      await page.getByRole('button',{name:'Comando',exact:true}).click();
      // Historical 20X candidate checks are retained in the repository; the new
      // design gate measures the final rendered product, not CSS declarations.
      await page.getByRole('button', { name: 'Encerrar atendimento', exact:true }).click();
      await page.getByRole('button', { name: /Retorno da Circulação Espontânea/ }).click();
      await page.getByRole('button',{name:'Materiais',exact:true}).click();
      await page.getByRole('button',{name:'Soros',exact:true}).click();
      await page.getByRole('button',{name:'Aumentar Soro fisiológico 250 mL',exact:true}).click();
      await auditDesign(page, width, 'materials', design, evidence);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.screenshot({path:join(evidence,'materials-'+width+'.png'),fullPage:false});
      await page.getByRole('button', { name: 'Relatórios', exact:true }).click();
      await page.getByRole('button', { name: 'Gerar Evolução Médica' }).click();
      await auditDesign(page, width, 'reports', design, evidence);
      await page.evaluate(() => window.scrollTo(0,0));
      await page.screenshot({path:join(evidence,'summary-'+width+'.png'),fullPage:false});
      await page.getByRole('button', { name: 'Ver Completa' }).click();
      await auditDesign(page, width, 'dialog', design, evidence);
      await page.screenshot({path:join(evidence,'report-'+width+'.png'),fullPage:false});
      const report = await page.locator('pre.acls-report-copy').innerText();
      assert.match(report, /Epinefrina: 1 registro/);
      assert.match(report, /desfibrilação 1x/);
      assert.match(report, /Amiodarona: 1 registro/);
      assert.match(report, /Soro fisiológico 250 mL/);
      assert.match(report, /Via aérea: Intubação orotraqueal/);
      assert.match(report, /Procedimento: Acesso intraósseo/);
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', {name:'Download',exact:true}).click();
      const download = await downloadPromise;
      assert.equal((await readFile(await download.path(),'utf8')).trim(),report.trim());
      assert.match(report, /Retorno da circulação espontânea \(RCE\) registrado/);
      await finishDesignAudit(design, width, evidence);
      assert.deepEqual(errors, [], 'browser runtime errors');
      results.push({ width, flow: 'passed', accessibilityViolations: [...scan.violations,...activeScan.violations].map(v => v.id) });
    } catch(error) {
      await page.screenshot({ path: join(evidence, 'failure-' + width + '.png'), fullPage: true }).catch(() => {});
      results.push({ width, flow: 'failed', error: String(error), pageErrors: errors });
    } finally { await writeFile(join(evidence,'design-qa-'+width+'.json'),JSON.stringify(design,null,2)); await context.close(); }
  }
} finally {
  await browser.close();
  await writeFile(join(evidence, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}
assert.equal(results.length, 5);
assert.ok(results.every(r => r.flow === 'passed' && r.accessibilityViolations.length === 0), 'Browser or accessibility acceptance failed');
