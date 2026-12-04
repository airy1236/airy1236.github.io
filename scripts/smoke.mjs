/**
 * Browser smoke test. Requires a running `npm run preview` (default :4321)
 * and a locally installed Chrome (playwright-core does not download a browser).
 *
 *   npm run preview
 *   npm run smoke
 */
import { chromium } from 'playwright-core';

const base = process.env.BASE_URL || 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('dialog', (dialog) => dialog.accept());

let failures = 0;
const check = async (name, fn) => {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${name} — ${error.message}`);
  }
};
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const routes = [
  '/',
  '/profile/',
  '/articles/',
  '/papers/',
  '/posts/quiet-pages/',
  '/posts/rich-content-sampler/',
  '/papers/mining-attribute-subspaces/',
  '/resources/',
  '/repository/',
  '/guestbook/',
  '/setting/',
  '/privacy/',
  '/zh/articles/',
  '/zh/papers/',
  '/zh/posts/quiet-pages/',
  '/zh/papers/mining-attribute-subspaces/',
  '/rss.xml',
  '/search-index.json'
];

for (const route of routes) {
  await check(`GET ${route}`, async () => {
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    assert(response.status() === 200, `status ${response.status()}`);
  });
}

await check('title arrow navigation', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.keyboard.press('ArrowDown');
  assert((await page.locator('#titleMenu .mi.on .cn').innerText()) === 'Repository', 'selection did not move');
});

await check('visit counter follows the configured provider', async () => {
  const badgeHits = [];
  const spy = (request) => {
    if (request.url().includes('visitorbadge') || request.url().includes('busuanzi')) badgeHits.push(request.url());
  };
  page.on('request', spy);
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const provider = await page.locator('#visits').getAttribute('data-visits');
  if (provider) {
    assert(provider === 'visitorbadge' || provider === 'busuanzi', `unexpected provider ${provider}`);
    await page.waitForTimeout(2500);
    const digits = (await page.locator('#visits .vd').allInnerTexts()).join('');
    const empty = await page.locator('#visits .vd-empty').count();
    if (empty === 0) {
      assert(/^\d{6}$/.test(digits), `digits not zero-padded: ${digits}`);
      const stampText = await page.locator('[data-visits-stamp]').innerText();
      assert(/^(today ·|live ·)/.test(stampText), `stamp did not settle: ${stampText}`);
    }
  } else {
    // snapshot mode: no third-party request at all
    await page.waitForTimeout(300);
    assert(badgeHits.length === 0, `snapshot mode requested a counter: ${badgeHits[0]}`);
    const digits = (await page.locator('#visits .vd').allInnerTexts()).join('');
    const empty = await page.locator('#visits .vd-empty').count();
    assert(empty === 0 ? /^\d{6}$/.test(digits) : true, `snapshot digits malformed: ${digits}`);
    assert((await page.locator('[data-visits-stamp]').innerText()).length > 0, 'stamp is empty');
  }
  page.off('request', spy);
});

await check('giscus thread is wired with the site repository', async () => {
  await page.goto(base + '/guestbook/', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('.giscus-shell script[src*="giscus.app/client.js"]'));
  const conf = await page.locator('.giscus-shell script[src*="giscus.app/client.js"]').evaluate((el) => ({
    repo: el.getAttribute('data-repo'),
    repoId: el.getAttribute('data-repo-id'),
    category: el.getAttribute('data-category'),
    categoryId: el.getAttribute('data-category-id'),
    mapping: el.getAttribute('data-mapping'),
    theme: el.getAttribute('data-theme'),
    lang: el.getAttribute('data-lang')
  }));
  assert(conf.repo === 'airy1236/airy1236.github.io', `unexpected repo ${conf.repo}`);
  assert(conf.repoId?.startsWith('R_'), 'repo id missing');
  assert(conf.category === 'Announcements' && conf.categoryId?.startsWith('DIC_'), 'category mismatch');
  assert(conf.mapping === 'pathname', `mapping is ${conf.mapping}`);
  assert(/\/giscus\/giscus\.css$/.test(conf.theme || ''), `theme url is ${conf.theme}`);
  assert(conf.lang === 'en', `lang is ${conf.lang}`);
  const zh = await page.evaluate(async (url) => {
    const res = await fetch(url);
    return res.text();
  }, base + '/zh/posts/quiet-pages/');
  assert(zh.includes('data-lang="zh-CN"'), 'zh page should request zh-CN');
});

await check('umami tracker is installed once per page', async () => {
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const tags = await page.evaluate(() =>
    [...document.querySelectorAll('script[src*="umami"]')].map((s) => ({
      src: s.getAttribute('src'),
      id: s.getAttribute('data-website-id'),
      dnt: s.getAttribute('data-do-not-track')
    }))
  );
  assert(tags.length === 1, `expected exactly one umami script, found ${tags.length}`);
  assert(/^https:\/\/cloud\.umami\.is\/script\.js$/.test(tags[0].src || ''), `unexpected src ${tags[0].src}`);
  assert(/^[0-9a-f-]{36}$/i.test(tags[0].id || ''), `website id looks wrong: ${tags[0].id}`);
  assert(tags[0].dnt === 'true', 'tracker should honour Do Not Track');
  const zhTags = await (await fetch(base + '/zh/articles/')).text();
  assert((zhTags.match(/data-website-id=/g) || []).length === 1, 'zh page should also carry exactly one tracker');
});

await check('search by tag', async () => {
  await page.goto(base + '/articles/?q=tag%3Aminimalism', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  assert((await page.locator('[data-search-grid] .slot:not(.empty)').count()) === 1, 'expected 1 result');
  assert((await page.locator('[data-search-status]').innerText()).includes('1 match'), 'status missing');
});

await check('search idle, shortcut and highlight', async () => {
  await page.goto(base + '/articles/', { waitUntil: 'networkidle' });
  await page.keyboard.press('/');
  await page.waitForTimeout(300);
  assert((await page.locator('[data-search-input]').evaluate((el) => el === document.activeElement)), 'shortcut did not focus search');
  assert((await page.locator('[data-panel="search"]').isVisible()), 'search panel not visible');
  assert((await page.locator('.search-hint').count()) === 1, 'search hint should render once');
  await page.keyboard.type('quiet');
  await page.waitForFunction(() => document.querySelector('[data-panel="search"]')?.getAttribute('data-search-state') === 'ready');
  assert((await page.locator('[data-search-grid] mark').count()) > 0, 'query was not highlighted');
  assert(new URL(page.url()).searchParams.get('q') === 'quiet', 'query missing from URL');
});

await check('archive timeline', async () => {
  await page.goto(base + '/articles/?tab=archive', { waitUntil: 'networkidle' });
  assert((await page.locator('.arch-item').count()) === 3, 'archive entry count wrong');
  assert((await page.locator('.arch-year').first().innerText()) === '2026', 'archive year missing');
});

await check('reader prev/next follow list order', async () => {
  const order = [];
  for (const listPath of ['/articles/', '/articles/page/2/']) {
    const response = await page.goto(base + listPath, { waitUntil: 'networkidle' });
    // The demo set fits on one page; skip the pagination route when it is absent.
    if (response.status() !== 200) continue;
    order.push(
      ...(await page.evaluate(() =>
        Array.from(document.querySelectorAll('[data-panel="all"] .slot[href]')).map((el) => el.getAttribute('href'))
      ))
    );
  }
  assert(order.length >= 2, 'not enough articles to test navigation');

  const nav = async (slug) => {
    await page.goto(base + slug, { waitUntil: 'networkidle' });
    return page.evaluate(() => {
      const foot = document.querySelector('.foot');
      const pick = (prefix) =>
        Array.from(foot.querySelectorAll('a[href]')).find((a) => a.textContent.trim().startsWith(prefix))?.getAttribute('href') || null;
      return {
        prev: pick('←'),
        next: pick('Next'),
        prevDisabled: Boolean(
          Array.from(foot.querySelectorAll('[aria-disabled="true"]')).find((el) => el.textContent.includes('Previous'))
        ),
        nextDisabled: Boolean(
          Array.from(foot.querySelectorAll('[aria-disabled="true"]')).find((el) => el.textContent.includes('Next'))
        ),
      };
    });
  };

  const first = await nav(order[0]);
  assert(first.prevDisabled && !first.prev, 'first article should not offer Previous');
  assert(first.next === order[1], `first article Next pointed at ${first.next}, expected ${order[1]}`);

  const last = await nav(order[order.length - 1]);
  assert(last.nextDisabled && !last.next, 'last article should not offer Next');
  assert(last.prev === order[order.length - 2], `last article Previous pointed at ${last.prev}, expected ${order[order.length - 2]}`);

  await page.goto(base + '/papers/mining-attribute-subspaces/', { waitUntil: 'networkidle' });
  assert((await page.locator('.paper-nav [aria-disabled="true"]').innerText()).includes('Previous'), 'first paper should disable Previous');
  assert((await page.locator('.paper-nav').innerText()).includes('Next paper'), 'first paper should keep Next');
});

await check('mermaid zoom below 100%', async () => {
  await page.goto(base + '/posts/rich-content-sampler/', { waitUntil: 'networkidle' });
  const frame = page.locator('[data-fence="mermaid"]');
  await frame.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-fence="mermaid"]')?.getAttribute('data-fence-state') === 'ready');
  const minus = frame.locator('[data-fence-zoom="-1"]');
  await minus.click();
  await minus.click();
  await minus.click();
  const label = await frame.locator('[data-fence-zoom-label]').innerText();
  const scale = Number(await frame.locator('.mermaid-zoom').evaluate((el) => (el.style.transform.match(/scale\(([\d.]+)\)/) || [])[1]));
  assert(Number(label.replace('%', '')) < 100, `zoom label stayed at ${label}`);
  assert(scale > 0 && scale < 1, `scale transform not applied (${scale})`);
});

await check('article audio and video playback', async () => {
  await page.goto(base + '/posts/rich-content-sampler/', { waitUntil: 'networkidle' });
  const audio = page.locator('figure.frame-audio audio');
  const video = page.locator('figure.frame-video video');
  await audio.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const el = document.querySelector('figure.frame-audio audio');
    return Boolean(el && el.readyState >= 1 && el.duration > 0);
  }, null, { timeout: 15000 });
  assert((await audio.locator('source').count()) === 2, 'audio should carry two formats');
  assert((await audio.evaluate((el) => el.duration)) > 4, 'audio metadata missing');
  await audio.evaluate((el) => /** @type {HTMLMediaElement} */ (el).play());
  await page.waitForFunction(
    () => {
      const el = document.querySelector('figure.frame-audio audio');
      return Boolean(el && el.currentTime > 0.1);
    },
    null,
    { timeout: 8000 }
  );
  assert(!(await audio.evaluate((el) => el.paused)), 'audio paused itself');
  await audio.evaluate((el) => /** @type {HTMLMediaElement} */ (el).pause());

  await video.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const el = document.querySelector('figure.frame-video video');
    return Boolean(el && el.readyState >= 1 && el.duration > 0);
  }, null, { timeout: 20000 });
  assert((await video.locator('source').count()) === 2, 'video should carry two formats');
  const poster = await video.getAttribute('poster');
  assert(Boolean(poster && poster.includes('.webp')), 'video poster missing');
  await video.evaluate((el) => /** @type {HTMLMediaElement} */ (el).play());
  await page.waitForFunction(
    () => {
      const el = document.querySelector('figure.frame-video video');
      return Boolean(el && el.currentTime > 0.1 && el.videoWidth > 0);
    },
    null,
    { timeout: 12000 }
  );
  assert(!(await video.evaluate((el) => el.paused)), 'video paused itself');
  await video.evaluate((el) => /** @type {HTMLMediaElement} */ (el).pause());
});

await check('model formats, textures and shaders', async () => {
  await page.goto(base + '/posts/rich-content-sampler/', { waitUntil: 'networkidle' });
  const frames = page.locator('figure.frame-model');
  for (let i = 0; i < (await frames.count()); i += 1) {
    await frames.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
  }
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll('figure.frame-model')).every((el) => el.getAttribute('data-fence-state') === 'ready'),
    null,
    { timeout: 30000 }
  );
  const info = await page.evaluate(() =>
    Array.from(document.querySelectorAll('figure.frame-model')).map((el) => ({
      format: el.getAttribute('data-format'),
      state: el.getAttribute('data-fence-state'),
      textures: Number(el.getAttribute('data-texture-count') || 0),
      specs: JSON.parse(el.getAttribute('data-textures') || '[]'),
      shader: el.getAttribute('data-frag'),
      canvas: Boolean(el.querySelector('.frame-canvas canvas'))
    }))
  );
  assert(
    info.map((item) => item.format).join(',') === 'glb,obj,ply,stl,obj,obj,obj',
    `unexpected formats ${info.map((i) => i.format)}`
  );
  assert(info.every((item) => item.canvas), 'a model frame never produced a canvas');
  assert(info.filter((item) => item.textures > 0).length === 3, 'textured models missing');
  assert(info.filter((item) => item.shader).length === 2, 'shader models missing');

  const woven = info.find((item) => item.textures === 2);
  assert(Boolean(woven), 'no model loaded two textures');
  assert(woven.specs[1].url.endsWith('g2.webp'), 'second texture slot is wrong');
  assert(woven.specs[1].name === 'mask', 'texture alias lost');
  assert(woven.specs[1].srgb === 'false', 'srgb flag lost');
  assert(woven.specs[1].wrap === 'repeat', 'wrap mode lost');
  assert((await page.locator('figure.frame-model .model-badges').last().innerText()).includes('TEXTURE ×2'), 'texture count badge missing');
});

await check('rich content frames render', async () => {
  await page.goto(base + '/posts/rich-content-sampler/', { waitUntil: 'networkidle' });
  const frames = page.locator('[data-fence]:visible');
  for (let i = 0; i < (await frames.count()); i += 1) {
    await frames.nth(i).scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
  }
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll('[data-fence]')).every((el) => el.getAttribute('data-fence-state') === 'ready'),
    null,
    { timeout: 20000 }
  );
  assert((await page.locator('.katex').count()) >= 2, 'KaTeX did not render');
  assert((await page.locator('.mermaid-zoom svg').count()) === 1, 'Mermaid diagram missing');
  assert((await page.locator('.frame-echarts canvas').count()) === 1, 'ECharts canvas missing');
});

await check('rich media opt-out', async () => {
  await page.goto(base + '/setting/', { waitUntil: 'networkidle' });
  await page.locator('[data-set-tab="content"]').click();
  await page.locator('[data-pref="richMedia"] button[data-val="off"]').click();
  await page.goto(base + '/posts/rich-content-sampler/', { waitUntil: 'networkidle' });
  assert((await page.evaluate(() => document.documentElement.dataset.richmedia)) === 'off', 'opt-out not applied');
  assert((await page.locator('[data-fence="echarts"]').getAttribute('data-fence-state')) === 'pending', 'chart loaded despite opt-out');
  await page.locator('[data-fence="echarts"] .frame-canvas').click();
  await page.waitForFunction(() => document.querySelector('[data-fence="echarts"]')?.getAttribute('data-fence-state') === 'ready');
  await page.goto(base + '/setting/', { waitUntil: 'networkidle' });
  await page.locator('[data-set-tab="content"]').click();
  await page.locator('[data-pref="richMedia"] button[data-val="on"]').click();
});

await check('paper figure caption', async () => {
  await page.goto(base + '/papers/mining-attribute-subspaces/', { waitUntil: 'networkidle' });
  const caption = await page.locator('.paper figcaption').first().innerText();
  assert(caption.startsWith('Figure 1.'), 'academic figure number missing');
  assert(!caption.startsWith('Figure 1. Figure 1.'), 'figure number duplicated');
  assert((await page.locator('.paper-tags a.tag-chip').first().getAttribute('href'))?.includes('/papers/?q=tag%3A'), 'paper tag is not a search link');
});

await check('resource search mode', async () => {
  await page.goto(base + '/resources/', { waitUntil: 'networkidle' });
  assert((await page.locator('input[type="search"]').count()) === 0, 'search input leaked into All view');
  assert((await page.locator('[data-res-grid] .rcard').count()) === 12, 'expected 12 cards per page');
  assert((await page.locator('[data-res-grid]').evaluate((el) => el.scrollHeight - el.clientHeight)) === 0, 'resource grid overflows vertically');
  await page.keyboard.press('/');
  await page.waitForTimeout(250);
  assert((await page.locator('input[type="search"]').count()) === 1, 'shortcut did not open resource search');
  assert((await page.locator('[data-res-head]').innerText()) === 'Search resources', 'search heading missing');
  await page.locator('[data-res-search]').fill('figma');
  await page.waitForTimeout(250);
  assert((await page.locator('[data-res-grid] .rcard').count()) === 1, 'resource query did not filter');
  await page.locator('[data-res-search]').fill('zzzz');
  await page.waitForTimeout(250);
  assert((await page.locator('.res-empty').innerText()).includes('NOTHING FOUND'), 'empty state missing');
});

await check('settings persist', async () => {
  await page.goto(base + '/setting/', { waitUntil: 'networkidle' });
  await page.locator('[data-pref="showRibbon"] button[data-val="off"]').click();
  assert((await page.evaluate(() => document.documentElement.dataset.ribbon)) === 'off', 'not applied');
  await page.reload({ waitUntil: 'networkidle' });
  assert((await page.evaluate(() => document.documentElement.dataset.ribbon)) === 'off', 'not persisted');
  await page.locator('[data-pref="showRibbon"] button[data-val="on"]').click();
});

await check('guestbook falls back to the local thread only when giscus is off', async () => {
  await page.goto(base + '/guestbook/', { waitUntil: 'networkidle' });
  const configured = await page.locator('[data-comments]').getAttribute('data-giscus-configured');
  if (configured === 'true') {
    assert((await page.locator('.cmt-form').count()) === 0, 'local form should not render next to giscus');
    assert((await page.locator('.giscus-shell iframe').count()) === 1, 'giscus iframe missing');
  } else {
    await page.fill('.cmt-name', 'Smoke test');
    await page.fill('.cmt-text', 'Hello from the smoke test.');
    await page.click('.cmt-form button[type="submit"]');
    await page.waitForTimeout(200);
    assert((await page.locator('.cmt-item').count()) === 1, 'note not rendered');
    assert((await page.locator('#gbStat').innerText()) === '1', 'count not updated');
    await page.reload({ waitUntil: 'networkidle' });
    assert((await page.locator('.cmt-item').count()) === 1, 'note did not persist');
  }
});

await check('language switch', async () => {
  await page.goto(base + '/posts/quiet-pages/', { waitUntil: 'networkidle' });
  await page.click('[data-lang-toggle] a[href="/zh/posts/quiet-pages/"]');
  await page.waitForLoadState('networkidle');
  assert((await page.locator('.r-body h1').first().innerText()) === '安静页面野外指南', 'wrong zh heading');
});

await check('resource filter and preview', async () => {
  await page.goto(base + '/resources/', { waitUntil: 'networkidle' });
  await page.locator('[data-res-cats] .res-cat', { hasText: 'Design' }).click();
  await page.waitForTimeout(150);
  assert((await page.locator('[data-res-grid] .rcard').count()) === 2, 'filter count wrong');
  await page.locator('[data-res-grid] .rcard').nth(1).click();
  assert((await page.locator('[data-res-preview] h4').innerText()) === 'Unsplash', 'preview did not switch');
});

await check('legacy deep link', async () => {
  await page.goto(base + '/?screen=articles', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  assert(page.url().endsWith('/articles/'), `landed on ${page.url()}`);
});

await check('custom 404', async () => {
  const response = await page.goto(base + '/does-not-exist/', { waitUntil: 'networkidle' });
  assert(response.status() === 404, `status ${response.status()}`);
  assert((await page.locator('.nf-no').count()) === 1, '404 card missing');
});

await check('chibi bubble greets and plays a sound', async () => {
  await page.goto(base + '/posts/winter-notebook/', { waitUntil: 'networkidle' });
  const bubble = page.locator('.r-chibi .say');
  assert((await bubble.count()) === 1, 'greeting bubble missing');
  assert((await bubble.innerText()).includes('Ciallo'), 'greeting text is wrong');
  assert((await bubble.evaluate((el) => el.tagName)) === 'BUTTON', 'the bubble is not clickable');
  await bubble.click();
  await page.waitForTimeout(200);
  const playing = await page.evaluate(() => {
    const audio = document.querySelector('audio.ciallo-audio');
    return Boolean(audio) && !audio.paused && audio.currentTime > 0;
  });
  assert(playing, 'clicking the bubble did not play the greeting');
});

await context.clearCookies();
await browser.close();
if (errors.length) {
  console.log(`\nPage errors: ${errors.length}`);
  errors.forEach((error) => console.log(' -', error));
  failures += errors.length;
}
console.log(`\n${failures === 0 ? 'Smoke test passed.' : `${failures} failure(s).`}`);
process.exitCode = failures === 0 ? 0 : 1;
