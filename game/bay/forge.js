// Four projects share stock with the farm, mine and bazaar.
(() => {
  'use strict';
  function part(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  const effects = {
    mill: [
      '风车会给田里送水，每日收成增加。',
      'Wind power improves the farm’s daily yield.',
      'farm',
      '去农田',
      'Farm',
    ],
    bridge: [
      '抄近路进洞，矿灯能多照 8 步。',
      'Arrive at the mine with 8 extra steps of lamplight.',
      'cave',
      '去矿洞',
      'Mine',
    ],
    arch: [
      '集市重新开张，每份散货多卖 1 贝币。',
      'Each item sold at the market now earns an extra shell.',
      'market',
      '去集市',
      'Market',
    ],
    lantern: [
      '让海对岸的朋友们看见灯号，重开星灯节。',
      'Send a signal across the water and reopen the Lantern Fair.',
      'festival',
      '去灯会',
      'Fair',
    ],
  };
  const sources = { coin: 'market', berry: 'farm', flax: 'farm', ore: 'cave', gem: 'cave' };
  const places = {
    market: ['去赶集', 'Visit market'],
    farm: ['去种植', 'Visit farm'],
    cave: ['去采矿', 'Visit mine'],
  };
  class BayForge {
    constructor(container, ctx) {
      this.ctx = ctx;
      this.root = part('div', 'bay-forge');
      this.tabs = part('div', 'bf-plans');
      this.tabs.role = 'group';
      this.tabs.setAttribute('aria-label', ctx.t('修复计划', 'Repair plans'));
      this.buttons = {};
      for (const id of ctx.plans) {
        const tab = part('button', 'bay-build');
        tab.dataset.plan = id;
        tab.append(
          ctx.icon(id, 30),
          part('span', '', ctx.t(...BayStory.plans[id].name)),
          part('span', 'bf-state'),
        );
        this.buttons[id] = tab;
        tab.onclick = () => this.select(id);
        this.tabs.append(tab);
      }
      const body = part('div', 'bf-layout'),
        left = part('div', 'bf-vista');
      this.canvas = part('canvas', 'bf-panel');
      this.canvas.width = 248;
      this.canvas.height = 146;
      this.canvas.setAttribute('role', 'img');
      this.caption = part('p', 'bf-caption');
      this.caption.setAttribute('aria-live', 'polite');
      this.right = part('div', 'bf-recipe');
      left.append(this.canvas, this.caption);
      body.append(left, this.right);
      this.root.append(this.tabs, body);
      container.append(this.root);
      this.select(ctx.options?.plan || ctx.plans.find((k) => !ctx.state.built[k]) || 'lantern');
      let animated = false;
      this.timer = setInterval(() => {
        if (!ctx.active()) return;
        if (ctx.motion() || animated) {
          animated = ctx.motion();
          this.paint();
        }
      }, 120);
    }
    paint() {
      WorkshopArt.draw(
        this.canvas.getContext('2d'),
        this.plan,
        this.ctx.state.built[this.plan],
        this.ctx.motion() ? performance.now() / 1000 : 0,
      );
    }
    select(id) {
      const { t, icon, plans, go, state, trade, item } = this.ctx;
      if (!plans.includes(id)) return;
      this.plan = id;
      const locked = plans.filter((k) => k !== 'lantern' && !state.built[k]);
      const requires = id === 'lantern' && locked.length > 0;
      const ready = state.built[id];
      const cost = this.ctx.costs[id];
      const afford = (key) => Object.entries(this.ctx.costs[key]).every(([k, n]) => state.stock[k] >= n);
      const missing = Object.keys(cost).filter((k) => state.stock[k] < cost[k]);
      const data = BayStory.plans[id],
        effect = effects[id];
      for (const key of plans) {
        const b = this.buttons[key];
        b.setAttribute('aria-pressed', key === id);
        b.querySelector('.bf-state').textContent = state.built[key]
          ? t('完工', 'Done')
          : key === 'lantern' && locked.length
            ? t('待开放', 'Locked')
            : afford(key)
              ? t('可修', 'Ready')
              : t('筹备', 'Gather');
      }
      this.canvas.setAttribute(
        'aria-label',
        t(...data.name) + ' · ' + this.buttons[id].querySelector('.bf-state').textContent,
      );
      this.paint();
      this.caption.textContent = t(...(ready ? data.after : data.before));
      this.right.replaceChildren();
      const heading = part('h3', '', t(...data.name));
      heading.prepend(icon(ready ? 'check' : 'blueprint', 26));
      this.right.append(heading, part('p', 'bf-effect', t(effect[0], effect[1])));
      const act = part('button', 'mini gold bay-confirm');
      if (ready) {
        this.right.append(part('div', 'bf-complete', t('工程完工', 'Construction complete')));
        act.textContent = t(effect[3], effect[4]);
        act.onclick = () => go(effect[2]);
      } else if (requires) {
        const row = part('div', 'bf-locks');
        row.append(part('p', '', t('先把这几处修好', 'Finish these repairs first')));
        for (const key of locked) {
          const b = part('button', 'mini', t(...BayStory.plans[key].name));
          b.onclick = () => this.buttons[key].click();
          row.append(b);
        }
        this.right.append(row);
        act.textContent = t('查看图纸', 'View plans');
        act.onclick = () => this.select(locked[0]);
      } else {
        const ul = part('ul', 'bf-cost');
        for (const [key, n] of Object.entries(cost)) {
          const have = state.stock[key];
          const row = part('li', have >= n ? 'enough' : 'short');
          row.append(icon(key, 22), part('span', '', item(key)), part('b', '', have + ' / ' + n));
          ul.append(row);
        }
        this.right.append(ul);
        if (!missing.length) {
          act.textContent = t('交付材料，开工', 'Use supplies & build');
          act.onclick = () => {
            if (state.built[id] || this.plan !== id) return;
            state.built[id] = true;
            if (!trade(cost, {})) {
              state.built[id] = false;
              return;
            }
            this.ctx.chime('win');
            this.select(id);
            this.buttons[id].focus({ preventScroll: true });
            if (this.ctx.motion()) this.canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 500 });
          };
        } else {
          const source = sources[missing.find((k) => k !== 'coin') || 'coin'];
          act.textContent = t(...places[source]);
          act.onclick = () => go(source);
        }
      }
      this.right.append(act);
    }
    destroy() {
      clearInterval(this.timer);
    }
  }
  window.BayForge = BayForge;
})();
