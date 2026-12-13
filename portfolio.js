// Data and publication choices live in Content. Only trusted local icons contain markup.
(() => {
  'use strict';

  const covers = new Set(['harbor', 'grove', 'summit', 'ruins', 'beacon', 'voyage']);
  const contactIcons = new Set([
    'github',
    'heart',
    'arrow',
    'bird',
    'spark',
    'book',
    'branch',
    'chest',
    'sun',
    'house',
    'play',
    'map',
    'moon',
    'sunset',
    'music',
  ]);

  function el(tag, className, ...children) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    for (const child of children) if (child) item.append(child);
    return item;
  }

  function icon(name) {
    const template = document.createElement('template');
    template.innerHTML = window.icon(name);
    return template.content.firstElementChild;
  }

  function button(className, ...children) {
    const item = el('button', className, ...children);
    item.type = 'button';
    return item;
  }

  function link(url, className, ...children) {
    if (!url) return null;
    const item = el('a', className, ...children);
    item.href = url;
    if (/^https?:/i.test(url)) {
      item.target = '_blank';
      item.rel = 'noopener noreferrer';
    }
    return item;
  }

  function selector(name, labels, attribute, change) {
    const group = el('div', 'pf-selector');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', name);
    labels.forEach((label, i) => {
      const option = button('pf-btn', label);
      option.dataset[attribute] = i;
      option.setAttribute('aria-pressed', String(i === 0));
      option.addEventListener('click', () => {
        for (const other of group.children) other.setAttribute('aria-pressed', String(other === option));
        change(i);
      });
      group.append(option);
    });
    return group;
  }

  function profile({ data, text, url, t, lang, handlers }) {
    const { name, alias, affiliation, contacts } = data.identity;
    const { title, paragraphs, sections } = data.profile;
    const layout = el('div', 'pf-profile');
    const body = el('div', 'pf-idbody');
    if (text(name)) body.append(el('h3', '', text(name)));
    if (text(alias)) body.append(el('span', 'pf-alias', text(alias)));
    if (text(affiliation)) body.append(el('p', '', text(affiliation)));
    const links = el('div', 'pf-contacts');
    for (const contact of contacts) {
      const address = url(contact.url);
      const label = text(contact.label);
      if (!address || !label) continue;
      const symbol = contactIcons.has(contact.icon) ? contact.icon : 'arrow';
      links.append(link(address, links.childElementCount ? 'pf-btn' : 'pf-btn pf-main', icon(symbol), label));
    }
    if (links.childElementCount) body.append(links);
    if (body.childElementCount) {
      const coast = el('div', 'pf-coast', icon('bird'), icon('spark'), icon('spark'));
      coast.setAttribute('aria-hidden', 'true');
      layout.append(el('aside', 'pf-id pf-box', coast, body));
    }

    const bio = el('div', 'pf-bio');
    if (text(title)) bio.append(el('h3', '', text(title)));
    for (const paragraph of paragraphs) {
      if (text(paragraph)) bio.append(el('p', '', text(paragraph)));
    }
    const areas = sections.filter((section) => text(section.body) || text(section.stack));
    if (areas.length) {
      const panels = el('div', 'pf-interests');
      panels.setAttribute('aria-live', 'polite');
      const interactive = areas.length > 1 && areas.every((section) => text(section.title));
      areas.forEach((section, i) => {
        const panel = el('section');
        panel.id = 'pf-area-' + i;
        panel.hidden = interactive && i !== 0;
        if (!interactive && text(section.title)) panel.append(el('h4', '', text(section.title)));
        if (text(section.body)) panel.append(el('p', '', text(section.body)));
        if (text(section.stack)) panel.append(el('b', '', text(section.stack)));
        panels.append(panel);
      });
      if (interactive) {
        const group = selector(
          t('切换栏目', 'Profile sections'),
          areas.map((section) => text(section.title)),
          'area',
          (index) => {
            Array.from(panels.children).forEach((panel, i) => (panel.hidden = i !== index));
          },
        );
        Array.from(group.children).forEach((item, i) => item.setAttribute('aria-controls', panels.children[i].id));
        bio.append(group);
      }
      bio.append(panels);
    }
    const nav = el('div', 'pf-links');
    for (const page of data.profile.compact ? [] : (data.modules ?? ['projects', 'contributions'])) {
      if (!['projects', 'contributions'].includes(page) || !data.visible(page) || !handlers.goto) continue;
      const entry = button('pf-btn', icon(page === 'projects' ? 'chest' : 'branch'), data.label(page, lang));
      entry.dataset.goto = page;
      entry.addEventListener('click', () => handlers.goto(page));
      nav.append(entry);
    }
    if (nav.childElementCount) (bio.childElementCount ? bio : body).append(nav);
    if (bio.childElementCount) layout.append(bio);
    return layout.childElementCount ? layout : null;
  }

  function projectCard(project, index, { data, text, url, t, lang, handlers }) {
    const name = text(project.name);
    const summary = text(project.summary);
    const stack = text(project.stack);
    const detail = text(project.detail);
    const demo = url(project.demo);
    const address = url(project.url);
    const label = text(project.linkLabel) || t('查看项目', 'View project');
    if (!name && !summary && !detail && !stack && !address && !demo) return null;
    const island = project.island && handlers.trial && data.name(project.island, lang);
    const badge = text(project.badge) || island;
    const cover = covers.has(project.cover) ? project.cover : 'neutral';
    const art = el('span', 'pf-art pf-art-' + cover);
    if (badge) art.append(el('span', 'pf-island', badge));

    const card = el('article', 'pf-card pf-box');
    if (project.id) card.dataset.project = project.id;
    const caption = el('span', 'pf-caption', name);
    const hasDetail = detail || stack || demo;
    if (hasDetail) {
      const toggle = button('pf-flip', art, caption);
      const more = el('div', 'pf-back');
      more.id = 'pf-project-' + (project.id || index);
      more.hidden = true;
      if (stack) more.append(el('b', '', stack));
      if (detail) more.append(el('p', '', detail));
      if (demo) more.append(link(demo, '', t('打开演示', 'View demo'), icon('arrow')));
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', more.id);
      toggle.setAttribute(
        'aria-label',
        [t('项目详情', 'Project details'), name, badge].filter(Boolean).join(' · '),
      );
      if (!name) caption.append(t('项目详情', 'Project details'));
      caption.append(el('span', 'pf-toggle'));
      toggle.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', String(more.hidden));
        more.hidden = !more.hidden;
        art.hidden = !more.hidden;
      });
      card.append(toggle, more);
    } else {
      card.append(art);
      if (name) card.append(caption);
    }
    if (summary) card.append(el('p', 'pf-intro', summary));
    const actions = el('div', 'pf-actions');
    if (address) {
      const entry = link(address, 'pf-btn', label, icon('arrow'));
      if (name) entry.setAttribute('aria-label', label + ' · ' + name);
      actions.append(entry);
    }
    if (island) {
      const trial = button('pf-btn pf-main', icon('play'), t('开始挑战', 'Play trial'));
      trial.dataset.trial = project.island;
      trial.setAttribute('aria-label', t('开始挑战', 'Play trial') + ' · ' + island);
      trial.addEventListener('click', () => handlers.trial(project.island));
      actions.append(trial);
    }
    if (actions.childElementCount) card.append(actions);
    return card;
  }

  function gallery(context) {
    const { data, handlers, t, url } = context;
    if (data.collection?.style === 'stamps') return window.renderCollection(context);
    const list = el('div', 'pf-grid', ...data.projects.map((item, i) => projectCard(item, i, context)));
    const foot = el('div', 'pf-foot');
    if (data.connectGame !== false && data.visible('atlas') && handlers.atlas) {
      const map = button('pf-btn', icon('map'), t('查看地图', 'View map'));
      map.dataset.atlas = '';
      map.addEventListener('click', () => handlers.atlas());
      foot.append(map);
    }
    const more = url(data.more.projects);
    if (more) foot.append(link(more, 'pf-link', t('查看更多', 'View more'), icon('arrow')));
    const output = document.createDocumentFragment();
    if (list.childElementCount) output.append(list);
    if (foot.childElementCount) output.append(foot);
    return output;
  }

  function contributions(context) {
    const { data, t, text, url, lang } = context;
    if (data.mail?.length) return window.renderMailbox(context);
    const output = document.createDocumentFragment();
    const list = el('ol', 'pf-log');
    const categories = [];
    for (const item of data.contributions) {
      const title = text(item.title);
      const summary = text(item.summary);
      const reference = text(item.reference);
      if (!title && !summary && !reference) continue;
      const category = text(item.category);
      if (category && !categories.includes(category)) categories.push(category);
      const row = el('li');
      row.dataset.category = String(categories.indexOf(category) + 1);
      const anchor = link(url(item.url), 'pf-record');
      const record = anchor || el('div', 'pf-record');
      const date = text(item.date);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const time = el('time', 'pf-date', date.replaceAll('-', '.'));
        time.dateTime = date;
        record.append(time);
      } else if (date) {
        record.append(el('span', 'pf-date', date));
      }
      const entry = el('span', 'pf-entry');
      if (title || reference) entry.append(el('strong', '', title, reference && el('b', '', reference)));
      if (summary) entry.append(el('span', '', summary));
      record.append(entry);
      if (category) record.append(el('span', 'pf-kind', category));
      if (anchor) record.append(icon('arrow'));
      row.append(record);
      list.append(row);
    }
    if (list.childElementCount) {
      const count = el('b', '', String(list.childElementCount));
      const status = el('p', 'pf-count', icon('branch'), data.label('contributions', lang), count);
      status.setAttribute('aria-live', 'polite');
      const tools = el('div', 'pf-tools');
      if (categories.length > 1 || (categories.length && list.querySelector('[data-category="0"]'))) {
        tools.append(
          selector(t('按类别筛选', 'Filter by category'), [t('全部', 'All'), ...categories], 'filter', (index) => {
            let total = 0;
            for (const item of list.children) {
              item.hidden = index !== 0 && item.dataset.category !== String(index);
              if (!item.hidden) total++;
            }
            count.textContent = String(total);
          }),
        );
      }
      tools.append(status);
      output.append(tools, list);
    }
    const more = url(data.more.contributions);
    if (more)
      output.append(el('div', 'pf-foot', link(more, 'pf-link', t('查看更多', 'View more'), icon('arrow'))));
    return output;
  }

  window.renderPortfolio = (container, page, lang, handlers = {}) => {
    const data = window.Content;
    const t = (zh, en) => (lang === 'en' ? en : zh);
    const text = (value) => data.text(value, lang).trim();
    const url = (value) => data.url(text(value));
    const view = el('div', 'pf');
    view.lang = t('zh-CN', 'en');
    const render = { profile, projects: gallery, contributions }[page];
    if (render && data.visible(page)) {
      const content = render({ data, t, text, url, lang, handlers });
      if (content) view.append(content);
    }
    container.replaceChildren(...(view.childElementCount ? [view] : []));
  };
})();
