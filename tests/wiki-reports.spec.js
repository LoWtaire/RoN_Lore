const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

if (process.env.RON_TEST_BROWSER) test.use({ launchOptions: { executablePath: process.env.RON_TEST_BROWSER } });

test('all mission reports expose their source data without leaking another report', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  const missions = await page.evaluate(() => DATA.flatMap(collection => collection.missions));
  expect(missions).toHaveLength(32);
  expect(missions.filter(mission => mission.wikiUrl)).toHaveLength(29);
  for (const mission of missions) {
    await page.locator('.archive-report-row').filter({ hasText: mission.name }).first().click();
    await expect(page.locator('#archive-summary')).toHaveText(mission.brief || "Briefing unavailable in the source data.");
    await expect(page.locator('#archive-report-civilians .archive-record-card')).toHaveCount(mission.civilians.length);
    await expect(page.locator('#archive-report-suspects .archive-record-card')).toHaveCount(mission.suspects.length);
    await expect(page.locator('#archive-evidence-strip figure')).toHaveCount(mission.evidence.length);
    await expect(page.locator('#archive-timeline-cards .archive-timeline-card')).toHaveCount(3);
    await expect(page.locator('#archive-timeline-cards [aria-current="true"] strong')).toHaveText(mission.name);
    expect(await page.locator('#archive-timeline-cards strong').evaluateAll(elements => elements.every(element => element.clientWidth > 180 && element.scrollWidth <= element.clientWidth))).toBe(true);
    if (mission.evidence.length) await expect(page.locator('#archive-evidence-strip figure').first().locator('figcaption > span')).toHaveText(mission.evidence[0].desc);
    if (mission.name === 'Thank You, Come Again') {
      await expect(page.locator('#archive-summary .archive-text-line')).not.toHaveCount(1);
      await expect(page.locator('.archive-analysis-grid .archive-text-bullet').first()).toBeAttached();
      await expect(page.locator('.archive-analysis-grid b').first()).toBeAttached();
      await page.screenshot({ path: test.info().outputPath('report-format.png') });
    }
    if (mission.wikiUrl) await expect(page.locator('#archive-source-attribution a')).toHaveAttribute('href', mission.wikiUrl);
    else await expect(page.locator('#archive-source-attribution')).toContainText('No wiki entry');
    await expect(page.locator('.archive-approval')).not.toContainText('Elias Porter');
    await page.locator('[data-archive-tab="reports"]').click();
  }
  expect(errors).toEqual([]);
});

test('English source prose and local edits stay separate from French and partial translations', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  await page.locator('.archive-report-row').first().click();
  const original = await page.locator('#archive-summary').textContent();
  const evidence = await page.locator('#archive-evidence-strip figure').first().locator('figcaption > span').textContent();
  await page.evaluate(() => setAdminAuthenticated(true, { allowRedirect: false }));
  await page.locator('#archive-edit-control').click();
  await page.locator('#archive-summary').fill('English edited briefing.');
  await page.locator('#archive-edit-control').click();
  await page.locator('#archive-language-toggle').click();
  await expect(page.locator('#archive-summary')).toHaveText(await page.evaluate(() => DATA[0].missions[0].translations.fr.brief));
  await expect(page.locator('#archive-language-label')).toHaveText('Traduit · FR');
  await expect(page.locator('.archive-pdf-viewport')).not.toContainText(evidence);
  await expect(page.locator('.archive-pdf-viewport')).not.toContainText(original);
  await expect(page.locator('.archive-pdf-viewport')).toHaveAttribute('lang', 'fr');
  await page.locator('#archive-edit-control').click();
  await page.locator('#archive-summary').fill('Briefing français saisi séparément.');
  await page.locator('#archive-edit-control').click();
  await page.locator('#archive-language-toggle').click();
  await expect(page.locator('#archive-summary')).toHaveText('English edited briefing.');
  await page.locator('#archive-language-toggle').click();
  await expect(page.locator('#archive-summary')).toHaveText('Briefing français saisi séparément.');
  await page.evaluate(() => { DATA[0].missions[1].translations.fr = { brief: 'Un briefing traduit.' }; });
  await page.locator('[data-archive-tab="reports"]').click();
  await page.locator('.archive-report-row').filter({ hasText: '23 Megabytes a Second' }).click();
  await expect(page.locator('#archive-summary')).toHaveText('Un briefing traduit.');
  await expect(page.locator('.archive-analysis-grid')).not.toContainText('Bring Order to Chaos');
});

test('wiki parser preserves nested briefing, apostrophes, multiline fields and final evidence', async () => {
  const { parseMission } = await import('../scripts/import-fandom-missions.mjs');
  const mission = parseMission('Fixture', `{{quote|text=Official description.|source=Game}}
{{RoN Operation Info
|title1=Test|casename=Case|faction=*[[Group]]
*[[Other Group]]|suspect=*One
*Two
|location=Somewhere
}}
== Mission Brief ==
{{Quote|quote=Complete briefing text.|source=Team Lead}}
== Mission Objectives ==
*Find evidence.
== Evidence ==
'''Owner's Notes:'''<br>First full description.
'''Second:'''<br>Final full description.`);
  expect(mission.caseName).toBe('Case');
  expect(mission.faction).toBe('Group Other Group');
  expect(mission.suspects.map(person => person.name)).toEqual(['One', 'Two']);
  expect(mission.brief).toBe('Complete briefing text.');
  expect(mission.objectives).toBe('• Find evidence.');
  expect(mission.evidence).toEqual([{ name: "Owner's Notes", desc: 'First full description.' }, { name: 'Second', desc: 'Final full description.' }]);
});
