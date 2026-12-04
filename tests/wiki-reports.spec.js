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
  for (const mission of missions) {
    await page.locator('.archive-report-row').filter({ hasText: mission.name }).first().click();
    await expect(page.locator('#archive-summary')).toHaveText(mission.brief || 'Briefing non disponible dans les données sources.');
    await expect(page.locator('#archive-report-civilians .archive-record-card')).toHaveCount(mission.civilians.length);
    await expect(page.locator('#archive-report-suspects .archive-record-card')).toHaveCount(mission.suspects.length);
    await expect(page.locator('#archive-evidence-strip figure')).toHaveCount(mission.evidence.length);
    if (mission.evidence.length) await expect(page.locator('#archive-evidence-strip figure').first().locator('figcaption > span')).toHaveText(mission.evidence[0].desc);
    if (mission.name === 'Thank You, Come Again') {
      await expect(page.locator('#archive-summary .archive-text-line')).not.toHaveCount(1);
      await expect(page.locator('.archive-analysis-grid .archive-text-bullet').first()).toBeAttached();
      await expect(page.locator('.archive-analysis-grid b').first()).toBeAttached();
      await page.screenshot({ path: test.info().outputPath('report-format.png') });
    }
    if (mission.wikiUrl) await expect(page.locator('#archive-source-attribution a')).toHaveAttribute('href', mission.wikiUrl);
    else await expect(page.locator('#archive-source-attribution')).toContainText('Aucune fiche wiki');
    await expect(page.locator('.archive-approval')).not.toContainText('Elias Porter');
    await page.locator('[data-archive-tab="reports"]').click();
  }
  expect(errors).toEqual([]);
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
