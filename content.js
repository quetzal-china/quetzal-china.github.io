// 这里只放已经确认可以公开的内容。留空的栏目自动隐藏。
// 文案可写普通字符串，或 { zh: '中文', en: 'English' }。完整字段与示例见 CONTENT.md。
window.portfolioContent = {
  home: {
    brand: 'Quetzal',
    title: 'liuyuxin',
    kicker: 'Player 01',
    tags: [],
    link: 'github',
  },
  meta: {
    title: 'liuyuxin · Quetzal',
    description: '',
    image: 'https://quetzal-china.github.io/assets/art/day.webp',
  },
  identity: {
    name: 'liuyuxin',
    alias: 'Quetzal',
    affiliation: '',
    contacts: [
      { id: 'mail', label: 'yuxin.liu@mail.nwpu.edu.cn', url: 'mailto:yuxin.liu@mail.nwpu.edu.cn', icon: 'heart' },
      { id: 'github', label: 'GitHub', url: 'https://github.com/quetzal-china', icon: 'github' },
    ],
  },
  profile: { title: '', paragraphs: [], sections: [], compact: true },

  // 内容可以直接写在这里。作品和信件较多，单独放在 works.js。
  connectGame: false,
  collection: { style: 'stamps', sort: 'stars', asOf: window.islandWorks.asOf },
  projects: window.islandWorks.projects,
  letters: window.islandWorks.letters,
  contributions: [],
  more: { projects: '', contributions: '' },
  labels: {
    profile: { zh: '名片', en: 'Player' },
    projects: { zh: '作品', en: 'Works' },
    contributions: { zh: '来往信件', en: 'Letters' },
  },
  modules: ['profile', 'projects', 'contributions'],
};
