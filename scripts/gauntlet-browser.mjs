import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(join(process.env.GAUNTLET_DEPS, 'package.json'));
const { chromium } = require('playwright');
const axe = require('axe-core');
const base = 'http://127.0.0.1:4173/';
const evidence = 'gauntlet-evidence';
await mkdir(evidence, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => { window.__feedbackURL = ''; window.open = (url) => { window.__feedbackURL = String(url); return null; }; });
    try {
      await page.goto(base);
      await page.getByRole('heading', { name: /Code Red/ }).first().waitFor();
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
      await page.getByRole('button', { name: /^DESFIB/ }).click();
      await page.getByRole('button', { name: 'BPM', exact:true }).click();
      await page.getByRole('button', { name: 'Pausar compressões' }).click();
      assert.equal(await page.getByTestId('cpr-heart').evaluate(e => e.classList.contains('cpr-heart')), false);
      await page.getByText('Abrindo o GitHub', { exact:true }).waitFor({ state:'hidden' });
      await page.screenshot({ path: join(evidence, 'session-' + width + '.png'), fullPage: true });
      await page.getByRole('button', { name: 'PARAR', exact:true }).click();
      await page.getByRole('button', { name: /Retorno da Circulação Espontânea/ }).click();
      await page.getByRole('button', { name: 'Relatórios', exact:true }).click();
      await page.getByRole('button', { name: 'Gerar Evolução Médica' }).click();
      await page.getByRole('button', { name: 'Ver Completa' }).click();
      const report = await page.locator('pre.acls-report-copy').innerText();
      assert.match(report, /Epinefrina: 1 registro/);
      assert.match(report, /desfibrilação 1x/);
      assert.match(report, /Retorno da circulação espontânea \(RCE\) registrado/);
      await page.screenshot({ path: join(evidence, 'report-' + width + '.png'), fullPage: true });
      assert.deepEqual(errors, [], 'browser runtime errors');
      results.push({ width, flow: 'passed', accessibilityViolations: scan.violations.map(v => v.id) });
    } catch(error) {
      await page.screenshot({ path: join(evidence, 'failure-' + width + '.png'), fullPage: true }).catch(() => {});
      results.push({ width, flow: 'failed', error: String(error), pageErrors: errors });
    } finally { await context.close(); }
  }
} finally {
  await browser.close();
  await writeFile(join(evidence, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}
assert.equal(results.length, 3);
assert.ok(results.every(r => r.flow === 'passed' && r.accessibilityViolations.length === 0), 'Browser or accessibility acceptance failed');
