// The renderer reads only approved, displayable fields. Game save keys never depend on authors or projects.
(() => {
  'use strict';
  const source = window.portfolioContent || {};
  const plain = (value) => (typeof value === 'string' ? value.trim() : '');
  const text = (value, lang = 'zh') =>
    plain(value) || plain(value?.[lang]) || plain(value?.zh) || plain(value?.en);
  const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
  const name = (id, lang) =>
    window.IslandLabels?.[id]?.[lang === 'en' ? 1 : 0] || window.IslandAtlas?.nameOf(id, lang) || '';
  const icons = new Set(['github', 'branch', 'heart', 'bird', 'arrow', 'map', 'book', 'chest', 'spark', 'sun']);
  function url(value) {
    const raw = plain(value);
    if (!/^(https:\/\/|mailto:)/i.test(raw)) return '';
    try {
      const link = new URL(raw);
      if (link.username || link.password || (link.protocol === 'mailto:' && !link.pathname)) return '';
      return link.href;
    } catch {
      return '';
    }
  }
  function contact(entry) {
    const href = url(entry?.url);
    if (!href || !text(entry?.label)) return null;
    return {
      id: plain(entry.id),
      label: entry.label,
      url: href,
      icon: icons.has(entry.icon) ? entry.icon : 'arrow',
    };
  }

  const home = source.home || {};
  const who = source.identity || {};
  const contacts = list(who.contacts).map(contact).filter(Boolean);
  const identity = { name: who.name, alias: who.alias, affiliation: who.affiliation, contacts };
  const primary =
    typeof home.link === 'string' ? contacts.find((c) => c.id && c.id === home.link) : contact(home.link);
  const profile = {
    compact: !!source.profile?.compact,
    title: source.profile?.title,
    paragraphs: list(source.profile?.paragraphs).filter((p) => text(p)),
    sections: list(source.profile?.sections).filter((s) => text(s.title) && (text(s.body) || text(s.stack))),
  };

  // IDs are independent of position, cover and optional island. Keep DOM IDs unique on incomplete drafts.
  const ids = new Set();
  const repository = (key) => (/^[\w.-]+\/[\w.-]+$/.test(plain(key)) ? 'https://github.com/' + plain(key) : '');
  const mail = [];
  const contributionsByRepo = new Map();
  for (const letter of list(source.letters)) {
    const { repo, number } = letter;
    if (!repository(repo) || !Number.isSafeInteger(number) || number < 1) continue;
    const group = contributionsByRepo.get(repo) ?? { merged: [], pending: [] };
    if (letter.merged) group.merged.push(number);
    else if (!letter.closed) group.pending.push(number);
    contributionsByRepo.set(repo, group);
    for (const kind of ['sent', 'reply', 'merged', 'closed']) {
      const at = letter[kind];
      if (at && Number.isFinite(Date.parse(at)))
        mail.push({ repo, number, url: repository(repo) + '/pull/' + number, at, kind });
    }
  }
  mail.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const projects = list(source.projects)
    .filter((p) => text(p.name) || repository(p.repo))
    .map((p, i) => {
      const base = /^[a-z0-9][a-z0-9_-]*$/i.test(plain(p.id)) ? p.id : 'work-' + (i + 1);
      let id = base;
      for (let n = 2; ids.has(id); n++) id = base + '-' + n;
      ids.add(id);
      const { merged, pending } = contributionsByRepo.get(p.repo) ?? { merged: [], pending: [] };
      return {
        ...p,
        id,
        merged,
        pending,
        name: text(p.name) ? p.name : p.repo.split('/')[1],
        url: url(p.url) || repository(p.repo),
        demo: url(p.demo),
        island: source.connectGame !== false && name(p.island) ? p.island : '',
        cover: name(p.cover) ? p.cover : '',
      };
    });
  const collection = {
    style: source.collection?.style === 'stamps' ? 'stamps' : 'cards',
    asOf: plain(source.collection?.asOf),
    sort: source.collection?.sort === 'stars' ? 'stars' : 'manual',
  };
  if (collection.sort === 'stars') {
    const stars = (p) => (Number.isSafeInteger(p.stars) && p.stars >= 0 ? p.stars : -1);
    projects.sort((a, b) => stars(b) - stars(a));
  }
  const contributions = list(source.contributions)
    .filter((c) => text(c.title))
    .map((c) => ({ ...c, url: url(c.url) }));
  const available = {
    profile: !!(
      text(identity.name) ||
      text(identity.alias) ||
      text(identity.affiliation) ||
      contacts.length ||
      text(profile.title) ||
      profile.paragraphs.length ||
      profile.sections.length
    ),
    projects: projects.length > 0,
    contributions: contributions.length > 0 || mail.length > 0,
  };
  const modules = [...new Set(list(source.modules ?? Object.keys(available)))].filter(
    (page) => Object.hasOwn(available, page) && available[page],
  );
  const visible = (page) => page === 'atlas' || modules.includes(page);
  const names = {
    profile: { zh: '档案', en: 'Profile' },
    projects: { zh: '项目', en: 'Projects' },
    contributions: { zh: '开源', en: 'Open source' },
    atlas: { zh: '地图', en: 'Map' },
  };
  const label = (page, lang) => text(source.labels?.[page], lang) || text(names[page], lang);
  const connectGame = source.connectGame !== false;
  const projectFor = (island) =>
    connectGame && visible('projects') && name(island) ? projects.find((p) => p.island === island) || null : null;
  function landing(lang) {
    const at = (value) => text(value, lang);
    const tags = list(home.tags)
      .map((item) => {
        const key = item.page;
        return { label: at(item.label ?? item), page: visible(key) ? key : '' };
      })
      .filter((tag) => tag.label);
    const headline = at(home.title) || (visible('profile') && at(who.name)) || name('harbor', 'en');
    return {
      brand: at(home.brand),
      headline,
      kicker: at(home.kicker),
      tags,
      primary,
      title: at(source.meta?.title) || [headline, at(home.brand)].filter(Boolean).join(' · '),
      description: at(source.meta?.description),
      image: /^https?:\/\//i.test(plain(source.meta?.image)) ? url(source.meta.image) : '',
    };
  }
  window.Content = {
    text,
    url,
    name,
    landing,
    visible,
    label,
    modules,
    projectFor,
    identity,
    profile,
    projects,
    contributions,
    collection,
    mail,
    connectGame,
    more: { projects: url(source.more?.projects), contributions: url(source.more?.contributions) },
  };
})();
