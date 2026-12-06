const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
if (process.env.RON_TEST_BROWSER) test.use({ launchOptions: { executablePath: process.env.RON_TEST_BROWSER } });

test('all reports and global interface switch between English and French and persist on reload', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  await expect(page.locator('[data-archive-tab="reports"]')).toHaveText('Reports');
  await expect(page.locator('#archive-search')).toHaveAttribute('placeholder', 'Search the archives…');
  await page.locator('#archive-settings').click();
  await page.locator('[data-settings-page="language"]').click();
  await expect(page.locator('#archive-translation-language')).toHaveValue('en');
  await page.locator('#archive-translation-language').selectOption('fr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('[data-archive-tab="reports"]')).toHaveText('Rapports');
  await expect(page.locator('#archive-search')).toHaveAttribute('placeholder', 'Rechercher dans les archives…');
  await page.locator('#settings-close').click();
  await page.locator('[data-archive-tab="people"]').click();
  await expect(page.locator('.archive-memorial-head')).toContainText('Portrait');
  await page.locator('[data-archive-tab="reports"]').click();
  const missions = await page.evaluate(() => DATA.flatMap(collection => collection.missions));
  for (const mission of missions) {
    await page.locator('.archive-report-row').filter({ hasText: mission.name }).first().click();
    await expect(page.locator('.archive-report-grid h3').first()).toHaveText('1. Briefing opérationnel');
    const translated = mission.translations.fr;
    await expect(page.locator('#archive-summary')).toHaveText(translated?.brief || 'Traduction non disponible pour ce briefing.');
    if (translated) {
      expect(translated.evidence).toHaveLength(mission.evidence.length);
      expect(translated.suspects).toHaveLength(mission.suspects.length);
      expect(translated.civilians).toHaveLength(mission.civilians.length);
      for (const field of ['brief', 'synopsis', 'objectives', 'calls', 'media', 'mapNotes', 'story', 'mediaTranscript']) {
        if (mission[field]) expect(translated[field]?.trim(), `${mission.name}: ${field}`).toBeTruthy();
      }
    }
    if (mission.name === 'Thank You, Come Again') await page.screenshot({ path: test.info().outputPath('report-fr.png') });
    await page.locator('[data-archive-tab="reports"]').click();
  }
  await page.reload();
  await expect(page.locator('#archive-splash-title')).toHaveText('Archives des opérations');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.locator('.archive-report-row').first().click();
  await page.locator('#archive-language-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.archive-report-grid h3').first()).toHaveText('1. Operational briefing');
  await expect(page.locator('#archive-summary')).toContainText('Team Lead:');
  await expect(page.locator('#archive-print-control')).toContainText('Print');
  await expect(page.locator('#archive-mission-list')).not.toContainText('CLÔTURÉE');
  await page.screenshot({ path: test.info().outputPath('report-en.png') });
  expect(errors).toEqual([]);
});
