(() => {
  const controls = new Map();
  let opened = null;

  function enhance(select) {
    if (controls.has(select)) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'archive-select';
    select.before(wrapper);
    wrapper.append(select);
    select.classList.add('archive-select-source');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    const button = document.createElement('button');
    button.type = 'button';
    button.id = `${select.id}-control`;
    button.className = 'archive-select-control';
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');
    const value = document.createElement('span');
    value.id = `${select.id}-value`;
    value.className = 'archive-select-value';
    value.setAttribute('data-no-i18n', '');
    const arrow = document.createElement('span');
    arrow.className = 'material-symbols-outlined archive-select-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = 'expand_more';
    button.append(value, arrow);
    wrapper.append(button);
    const label = document.querySelector(`label[for="${CSS.escape(select.id)}"]`);
    if (label) {
      label.id ||= `${select.id}-label`;
      label.htmlFor = button.id;
      button.setAttribute('aria-labelledby', `${label.id} ${value.id}`);
    } else button.setAttribute('aria-labelledby', value.id);
    const menu = document.createElement('div');
    menu.id = `${select.id}-options`;
    menu.className = 'archive-select-menu';
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('data-no-i18n', '');
    menu.setAttribute('aria-labelledby', label?.id || value.id);
    menu.hidden = true;
    document.body.append(menu);
    button.setAttribute('aria-controls', menu.id);
    let activeIndex = -1;
    let signature = '';
    let search = '';
    let searchTime = 0;
    const enabled = () => [...select.options].map((option, index) => option.disabled ? -1 : index).filter(index => index >= 0);

    function close(restoreFocus = false) {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.removeAttribute('aria-activedescendant');
      if (opened === control) opened = null;
      if (restoreFocus) button.focus({ preventScroll: true });
    }
    function position() {
      const rect = button.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 12;
      const above = rect.top - 12;
      const upwards = below < 180 && above > below;
      menu.style.width = `${Math.min(rect.width, window.innerWidth - 16)}px`;
      menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8))}px`;
      menu.style.maxHeight = `${Math.max(80, Math.min(320, upwards ? above : below))}px`;
      menu.style.top = upwards ? 'auto' : `${rect.bottom + 5}px`;
      menu.style.bottom = upwards ? `${window.innerHeight - rect.top + 5}px` : 'auto';
    }
    function highlight(index) {
      activeIndex = index;
      [...menu.children].forEach((option, optionIndex) => option.classList.toggle('is-active', optionIndex === index));
      const option = menu.children[index];
      if (option) {
        button.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      }
    }
    function choose(index) {
      if (!select.options[index] || select.options[index].disabled) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      close(true);
    }
    function sync() {
      const options = [...select.options];
      const current = options[select.selectedIndex]?.textContent || '';
      if (value.textContent !== current) value.textContent = current;
      if (button.disabled !== select.disabled) button.disabled = select.disabled;
      const nextSignature = JSON.stringify([select.value, select.disabled, options.map(option => [option.value, option.textContent, option.disabled])]);
      if (signature === nextSignature) return;
      signature = nextSignature;
      menu.replaceChildren(...options.map((option, index) => {
        const row = document.createElement('div');
        row.id = `${menu.id}-${index}`;
        row.className = 'archive-select-option';
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(index === select.selectedIndex));
        row.setAttribute('aria-disabled', String(option.disabled));
        const text = document.createElement('span');
        text.textContent = option.textContent;
        row.append(text);
        if (index === select.selectedIndex) {
          const check = document.createElement('span');
          check.className = 'material-symbols-outlined';
          check.setAttribute('aria-hidden', 'true');
          check.textContent = 'check';
          row.append(check);
        }
        row.addEventListener('pointerdown', event => event.preventDefault());
        row.addEventListener('click', () => choose(index));
        return row;
      }));
      if (select.disabled && !menu.hidden) close();
      if (!menu.hidden) { position(); highlight(select.selectedIndex); }
    }
    function open() {
      if (select.disabled) return;
      opened?.close();
      sync();
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      opened = control;
      position();
      highlight(select.selectedIndex >= 0 ? select.selectedIndex : enabled()[0]);
    }
    const control = { select, button, menu, sync, close, position };
    controls.set(select, control);
    button.addEventListener('click', () => menu.hidden ? open() : close());
    button.addEventListener('keydown', event => {
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        if (menu.hidden) open();
        const options = enabled();
        const index = options.indexOf(activeIndex);
        const next = event.key === 'Home' ? options[0] : event.key === 'End' ? options.at(-1) : options[Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))];
        if (next !== undefined) highlight(next);
      } else if (['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        if (menu.hidden) open(); else choose(activeIndex);
      } else if (event.key === 'Escape' && !menu.hidden) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      } else if (event.key === 'Tab') close();
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        const now = Date.now();
        search = now - searchTime > 700 ? event.key : search + event.key;
        searchTime = now;
        if (menu.hidden) open();
        const match = enabled().find(index => select.options[index].textContent.trim().toLocaleLowerCase().startsWith(search.toLocaleLowerCase()));
        if (match !== undefined) highlight(match);
      }
    });
    select.addEventListener('change', sync);
    select.addEventListener('input', sync);
    sync();
  }
  function refresh() {
    document.querySelectorAll('#settings-panel select.edit-input').forEach(enhance);
    controls.forEach(control => control.sync());
    if (opened && !opened.button.getClientRects().length) opened.close();
  }
  document.addEventListener('pointerdown', event => {
    if (opened && !opened.button.contains(event.target) && !opened.menu.contains(event.target)) opened.close();
  });
  document.addEventListener('focusin', event => {
    if (opened && !opened.button.contains(event.target) && !opened.menu.contains(event.target)) opened.close();
  });
  window.addEventListener('resize', () => opened?.position());
  document.addEventListener('scroll', event => {
    if (opened && !opened.menu.contains(event.target)) opened.close();
  }, true);
  refresh();
  new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'disabled', 'selected', 'value'] });
})();
