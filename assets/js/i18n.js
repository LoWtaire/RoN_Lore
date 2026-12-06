(() => {
  const normalize = text => String(text).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const vocabulary = new Map();
  const addPair = (fr, en) => {
    if (!fr || !en) return;
    const pair = { fr, en };
    // Prefer original French labels when an English alias is ambiguous
    // (for example a portrait photograph versus portrait page orientation).
    if (!vocabulary.has(normalize(en))) vocabulary.set(normalize(en), pair);
    vocabulary.set(normalize(fr), pair);
  };
  (globalThis.UI_LANGUAGE_PAIRS || []).forEach(([fr, en]) => addPair(fr, en));
  // The people directory also uses descriptions from the mission corpus.
  for (const [title, source] of Object.entries(globalThis.WIKI_MISSION_DATA || {})) {
    const translation = globalThis.MISSION_TRANSLATIONS?.[title];
    if (!translation) continue;
    for (const type of ['civilians', 'suspects', 'evidence']) {
      (source[type] || []).forEach((item, index) => {
        const translated = translation[type]?.[index];
        if (translated?.desc) addPair(translated.desc, item.desc);
        if (type === 'evidence' && translated?.name) addPair(translated.name, item.name);
      });
    }
  }
  const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const templates = (globalThis.UI_LANGUAGE_TEMPLATES || []).flatMap(([fr, en]) => [fr, en].map(source => {
    const slots = [];
    const fragments = source.split(/(\{\d+\})/g).map(part => {
      if (/^\{\d+\}$/.test(part)) { slots.push(part); return '(.+?)'; }
      return escapeRegex(part).replace(/\s+/g, '\\s+');
    });
    return { match: new RegExp(`^${fragments.join('')}$`, 'i'), fr, en, slots };
  }));
  let language = localStorage.getItem('ronLoreReportTranslationEnabled') === 'true' ? (localStorage.getItem('ronLoreTranslationLanguage') || 'fr') : 'en';
  const translate = text => {
    const raw = String(text);
    const trimmed = raw.trim();
    const pair = vocabulary.get(normalize(trimmed));
    let result;
    if (pair) {
      result = pair[language];
      if (trimmed === trimmed.toUpperCase() && /[A-Za-zÀ-ÿ]/.test(trimmed)) result = result.toUpperCase();
    } else {
      for (const template of templates) {
        const match = trimmed.match(template.match);
        if (!match) continue;
        result = template[language];
        template.slots.forEach((slot, index) => {
          const value = match[index + 1];
          result = result.replaceAll(slot, value.length < trimmed.length ? translate(value).trim() : value);
        });
        break;
      }
    }
    return result === undefined ? raw : raw.replace(trimmed, result);
  };
  const textSources = new WeakMap();
  const attrSources = new WeakMap();
  const observer = new MutationObserver(() => apply());
  const observe = () => observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label', 'alt'] });
  function apply() {
    observer.disconnect();
    document.documentElement.lang = language;
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.nodeValue.trim() || node.parentElement.closest('script, style, .material-symbols-outlined, [contenteditable="true"], [data-no-i18n]')) continue;
      const previous = textSources.get(node);
      const source = previous && node.nodeValue === previous.rendered ? previous.source : node.nodeValue;
      const rendered = translate(source);
      if (node.nodeValue !== rendered) node.nodeValue = rendered;
      textSources.set(node, { source, rendered });
    }
    document.querySelectorAll('[placeholder], [title], [aria-label], img[alt]').forEach(element => {
      if (element.closest('[data-no-i18n]')) return;
      const saved = attrSources.get(element) || {};
      for (const name of ['placeholder', 'title', 'aria-label', 'alt']) {
        if (!element.hasAttribute(name)) continue;
        const current = element.getAttribute(name);
        const source = saved[name] && current === saved[name].rendered ? saved[name].source : current;
        const rendered = translate(source);
        if (current !== rendered) element.setAttribute(name, rendered);
        saved[name] = { source, rendered };
      }
      attrSources.set(element, saved);
    });
    observe();
  }
  window.RON_I18N = {
    t: translate,
    get language() { return language; },
    setLanguage(value) { language = value === 'fr' ? 'fr' : 'en'; apply(); }
  };
  apply();
})();
