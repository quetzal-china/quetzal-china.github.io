// Standalone island trials. The data below belong to fictional exercises.
(() => {
  'use strict';
  const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);
  const button = (action, label, attrs = '') =>
    `<button type="button" data-trial="${action}" ${attrs}>${label}</button>`;
  const pressed = (flag) => `aria-pressed="${flag}"`;
  const disabled = (flag) => (flag ? 'disabled' : '');
  const sequencesEqual = (a, b) => a.join() === b.join();

  // The four number cards are the only possible operands. Evaluate products
  // first and then sum the signed terms, without interpreting code.
  function value(tokens) {
    if (tokens.length % 2 !== 1) return null;
    const terms = [Number(tokens[0])];
    for (let i = 1; i < tokens.length; i += 2) {
      const op = tokens[i],
        n = Number(tokens[i + 1]);
      if (op === '+') terms.push(n);
      if (op === '−') terms.push(-n);
      if (op === '×') terms.push(terms.pop() * n);
      if (op === '÷') terms.push(terms.pop() / n);
    }
    return sum(terms);
  }

  function challenges(t) {
    const pipeline = [
      ['fetch', 'pages = fetch(urls)'],
      ['parse', 'rows = parse(pages)'],
      ['dedupe', 'items = dedupe(rows)'],
      ['save', 'save(items)'],
    ];
    const groups = ['island', 'grove', 'owl'];
    const limits = [1024, 384, 768];
    const floors = [1, 2, 6, 7, 8];
    const readings = [
      ['A', 7],
      ['B', null],
      ['B', 10],
      ['C', 16],
      ['A', 8],
      ['D', null],
    ];
    const mean = (kept) => {
      const data = readings.filter((_, i) => kept.includes(i)).map(([, n]) => n);
      if (!data.length || data.includes(null)) return '—';
      return Number((sum(data) / data.length).toFixed(2)) + ' m/s';
    };
    const cards = ['2', '3', '5', '7'];
    const operators = ['+', '−', '×', '÷'];
    const unpick = t('移除', 'Remove');
    const toggle = (queue, item) => {
      const i = queue.indexOf(item);
      if (i === -1) queue.push(item);
      else queue.splice(i, 1);
    };

    return {
      harbor: {
        icon: 'map',
        name: t('风铃港的收信箱', 'The island inbox'),
        prompt: t(
          '手里只有网址列表 urls。依次点击四行代码，把港口来信去重后存入笔记。再点一次可以撤回。',
          'Start with urls. Tap the four lines in order to save each letter once. Tap again to remove a line.',
        ),
        initial: () => [],
        view: (order) => `
          <div class="tr-pipeline"><code>urls</code>${order.map((i) => `<span>→</span>${button('drop:' + i, pipeline[i][0], `aria-label="${unpick} ${pipeline[i][0]}"`)}`).join('')}
            <span class="tr-count">${order.length} / 4</span></div>
          <div class="tr-code">${[2, 0, 3, 1]
            .map((i) =>
              button(
                'take:' + i,
                `<b>${order.includes(i) ? order.indexOf(i) + 1 : '+'}</b><code>${pipeline[i][1]}</code>`,
                pressed(order.includes(i)),
              ),
            )
            .join('')}</div>`,
        pick(order, i) {
          toggle(order, i);
        },
        test: (order) => sequencesEqual(order, [0, 1, 2, 3]),
        hint: t(
          '读等号右边的参数。第一步用 urls，第二步用刚得到的 pages。',
          'Read each input in parentheses. First use urls, then the new pages.',
        ),
        wrong: t(
          '有一步还拿不到需要的数据。检查每个变量是否都提前定义了。',
          'Check that every variable has been defined before the line that uses it.',
        ),
        won: t(
          '笔记已归档。先抓取和解析，再去重，最后写入笔记。',
          'Archived! Fetch the pages, parse the rows, deduplicate and save.',
        ),
      },
      grove: {
        icon: 'feather',
        name: t('回声林的内存迷阵', 'Memory in the grove'),
        prompt: t(
          '猫头鹰独占这条 cgroup 路径。只调整一层 memory.max，让它的有效内存上限恰好为 640 MiB。',
          'The owl is alone on this cgroup path. Edit one memory.max limit to give it exactly 640 MiB.',
        ),
        initial: () => [...limits],
        view: (caps) => `<div class="tr-groups">${caps
          .map(
            (cap, i) => `
          <div class="tr-group">
            <code>${i ? '└ ' : ''}${groups[i]}</code>
            <span class="tr-meter"><i></i></span>
            ${button('minus:' + i, '−', `aria-label="${groups[i]} −128 MiB" ${disabled(cap <= 128)}`)}
            <code>${cap}</code>
            ${button('plus:' + i, '+', `aria-label="${groups[i]} +128 MiB" ${disabled(cap >= 1024)}`)}
          </div>`,
          )
          .join('')}</div><div class="tr-readout"><code>/island/grove/owl</code>
          <output>${Math.min(...caps)} MiB</output></div>`,
        layout(board, caps) {
          board.querySelectorAll('.tr-meter i').forEach((bar, i) => {
            const cap = caps[i];
            if (Number.isInteger(cap) && cap >= 128 && cap <= 1024 && cap % 128 === 0) {
              bar.style.width = (cap / 1024) * 100 + '%';
            }
          });
        },
        pick(caps, i, action) {
          if (!Number.isInteger(i) || i < 0 || i >= caps.length) return;
          caps[i] = Math.max(128, Math.min(1024, caps[i] + (action === 'plus' ? 128 : -128)));
        },
        test: (caps) => Math.min(...caps) === 640 && caps.filter((x, i) => x !== limits[i]).length === 1,
        hint: t(
          '从 owl 往上查。三层上限中，最小的那一个决定结果。',
          'Trace owl back to the root. The smallest of the three caps wins.',
        ),
        wrong: t(
          '只需改动一层。重置后，试着提高限制最紧的那一层。',
          'Only one cap needs to change. Reset and try raising the tightest limit.',
        ),
        won: t(
          '瓶颈在 grove。现在 min(1024, 640, 768) = 640 MiB。',
          'Grove was the bottleneck. Now min(1024, 640, 768) = 640 MiB.',
        ),
      },
      ruins: {
        icon: 'key',
        name: t('潮汐遗迹的升降梯', 'Lift in the ruins'),
        prompt: t(
          '从 4 层上行。按 LOOK 调度依次点击五个呼叫楼层。先沿途停靠，到最高请求层后再折返。',
          'Start on floor 4 going up. Tap all five calls in LOOK order. Stop along the way and reverse at the highest request.',
        ),
        initial: () => [],
        view: (order) => `
          <div class="tr-rail">
            <span class="tr-car" aria-hidden="true"></span>
            ${Array.from({ length: 8 }, (_, n) => n + 1)
              .map((floor) =>
                floors.includes(floor)
                  ? button('take:' + floor, floor, pressed(order.includes(floor)))
                  : `<b>${floor}</b>`,
              )
              .join('')}
          </div>
          <div class="tr-readout"><code>4 ↑ ${order.join(' → ')}</code>
            ${button('undo', '↶ ' + t('撤回', 'Undo'), disabled(!order.length))}</div>`,
        layout(board, order) {
          const floor = order.at(-1);
          board.querySelector('.tr-car').style.setProperty('--at', String(floors.includes(floor) ? floor : 4));
        },
        pick(order, floor, action) {
          if (action === 'undo') order.pop();
          else if (floors.includes(floor)) toggle(order, floor);
        },
        test: (order) => sequencesEqual(order, [6, 7, 8, 2, 1]),
        hint: t(
          '先往上找离 4 层最近的请求。下行时会先经过 2 层。',
          'Find the nearest call above 4. On the way down, you reach floor 2 before floor 1.',
        ),
        wrong: t(
          '还有漏停或绕路。检查上行和下行是否分别按顺序停靠。',
          'A stop is missing or out of order. Check the upward and downward runs.',
        ),
        won: t(
          '五站全部抵达。沿途停靠，只在 8 层换了一次方向。',
          'All five stops reached! The lift only changed direction once, at floor 8.',
        ),
      },
      summit: {
        icon: 'lens',
        name: t('星落峰的观测簿', 'A wind log on the peak'),
        prompt: t(
          '下方是按时间排列的风速记录。点掉缺失值和重复项，每个测站只保留最早的有效记录。',
          'These wind readings are in time order. Remove missing and duplicate values so each station keeps its first valid reading.',
        ),
        initial: () => readings.map((_, i) => i),
        view: (kept) => `<div class="tr-log">${readings
          .map(([station, n], i) =>
            button(
              'keep:' + i,
              `<code>#0${i + 1} · ${station}</code><b>${n ?? 'NaN'}</b><span>${kept.includes(i) ? '✓ ' + t('保留', 'Keep') : '× ' + t('剔除', 'Drop')}</span>`,
              pressed(kept.includes(i)),
            ),
          )
          .join('')}</div>
          <div class="tr-readout"><code>mean(wind)</code><output>${mean(kept)}</output></div>`,
        pick(kept, i) {
          toggle(kept, i);
        },
        test: (kept) => sequencesEqual([...kept].sort(), [0, 2, 3]),
        hint: t(
          'NaN 表示没有读数。B 站的第一条记录缺失，下一条仍然有效。',
          'NaN marks missing data. B has no first reading, but its next entry is valid.',
        ),
        wrong: t(
          '逐站核对编号，去掉 NaN 后，每站只能留下最早的一条。',
          'Discard NaN first, then keep just the earliest entry for each station.',
        ),
        won: t(
          '留下 #01、#03 和 #04，平均风速为 11 m/s。编号保留了数据来源。',
          'Kept #01, #03 and #04. Mean wind speed is 11 m/s. The IDs preserve the sources.',
        ),
      },
      beacon: {
        icon: 'bell',
        name: t('灯芯的算式', 'The lantern formula'),
        prompt: t(
          '每张数字卡都用一次，拼出结果为 24 的算式。运算符可以重复，先乘除后加减。',
          'Use each number once to make 24. Operators may repeat. Multiplication and division come first.',
        ),
        initial: () => [],
        view: (expr) => {
          const useOp = expr.length % 2 === 1;
          const result = value(expr);
          return `<div class="tr-readout tr-math"><code>${expr.join(' ') || '…'}${result === null ? '' : ' = ' + Number(result.toFixed(3))}</code>
            ${button('undo', '↶ ' + t('撤回', 'Undo'), disabled(!expr.length))}</div>
            <div class="tr-keys">${[...cards, ...operators]
              .map((symbol, i) =>
                button(
                  'key:' + i,
                  symbol,
                  disabled(i < 4 ? useOp || expr.includes(symbol) : !useOp || expr.length >= 7),
                ),
              )
              .join('')}</div>`;
        },
        pick(expr, index, action) {
          if (action === 'undo') expr.pop();
          else expr.push([...cards, ...operators][index]);
        },
        test: (expr) => expr.length === 7 && Math.abs(value(expr) - 24) < 1e-8,
        hint: t(
          '7 × 3 离 24 还差 3。剩下的两张卡可以凑出这个差值。',
          '7 × 3 is three short of 24. The two remaining cards can make that difference.',
        ),
        wrong: t(
          '检查等号左边是否用完四张数字卡，以及乘除优先级。',
          'Use all four cards and check the order of operations.',
        ),
        won: t(
          '算式成立，灯芯亮起！先计算乘除，再汇总带正负号的各项。',
          'The lantern glows! Multiply and divide first, then sum the signed terms.',
        ),
      },
      voyage: {
        icon: 'star',
        name: t('逐星海的潮位图', 'Reading the tide'),
        prompt: t(
          '像素坐标从上向下增加。拖动标尺，让金色水线经过红点，读出潮位。红点位于第 30 像素。',
          'Pixels increase downward. Move the gold line to the red sample at pixel 30, then submit its height.',
        ),
        initial: () => [2],
        view: ([level]) => `
          <div class="tr-tide">
            <svg viewBox="0 0 224 108" role="img" aria-label="${t('第 0 像素为 10 米，第 100 像素为 0 米。', 'Pixel 0 is 10 m. Pixel 100 is 0 m.')}">
              <path fill="#f3fcff" d="M25 4H193V104H25Z"/>
              <path fill="#a9e8e8" d="M25 84L67 54L109 74L151 34L193 54V104H25Z"/>
              <path stroke="#8fc6d8" stroke-dasharray="2 2" d="M25 4H193M25 54H193"/>
              <path fill="none" stroke="#14243e" d="M25 4V104H193"/>
              <path fill="none" stroke="#1762a1" stroke-width="2" d="M25 84L67 54L109 74L151 34L193 54"/>
              <path class="tr-waterline" stroke="#ed981e" stroke-width="3" d="M25 ${104 - level * 10}H193"/>
              <path fill="#eb4845" stroke="#14243e" d="M148 31h6v6h-6z"/>
              <g fill="#14243e"><text x="1" y="8">10 m</text><text x="7" y="107">0 m</text>
                <text x="198" y="8">0 px</text><text x="198" y="37">30</text><text x="198" y="107">100</text></g>
            </svg>
            <div><code>pixel, m</code><output>30, ${level}</output>
              <input type="range" min="0" max="10" step="1" value="${level}" aria-label="${t('潮位（米）', 'Tide height in metres')}">
              <div>${button('minus', '−', disabled(level === 0))}${button('plus', '+', disabled(level === 10))}</div>
            </div>
          </div>`,
        pick(level, _, action) {
          level[0] += action === 'plus' ? 1 : -1;
        },
        test: ([level]) => level === 7,
        hint: t(
          '顶部为 10 米。向下每走 10 像素，潮位值就少 1 米。',
          'The top is 10 m. Each 10 pixels downward subtracts one metre.',
        ),
        wrong: t(
          '水线还没有对准红点。从 10 米开始往下数。',
          'The line missed the red point. Count downward from 10 metres.',
        ),
        won: t(
          '潮位是 7 米。把像素坐标换算为潮位，需要用 10 − 30 ÷ 10。',
          'Tide height is 7 m. Convert the image coordinate with 10 − 30 ÷ 10.',
        ),
      },
    };
  }

  window.CodeTrial = class CodeTrial {
    constructor(
      container,
      { id, lang = 'zh', related = null, complete = () => {}, close = () => {}, motion = () => true },
    ) {
      const t = (zh, en) => (lang === 'en' ? en : zh);
      const trial = challenges(t)[id];
      if (!trial) throw new RangeError('Unknown island');
      const el = (this.el = document.createElement('section'));
      el.className = 'trial';
      el.lang = lang === 'en' ? 'en' : 'zh-CN';
      el.setAttribute('aria-label', trial.name);
      el.innerHTML = `
        <div class="tr-heading">
          <canvas width="22" height="22" aria-hidden="true"></canvas>
          <h3></h3>
        </div>
        <p class="tr-prompt"></p>
        <div class="tr-board"></div>
        <div class="tr-msg" aria-live="polite" role="status"></div>
        <div class="tr-controls">
          ${button('back', '‹ ' + t('返回', 'Back'))}
          ${button('hint', t('提示', 'Hint'))}
          ${button('reset', t('重置', 'Reset'))}
          ${button('submit', t('验证答案', 'Check'))}
        </div>`;
      el.querySelector('h3').textContent = trial.name;
      el.querySelector('.tr-prompt').textContent = trial.prompt;
      if (related) el.querySelector('.tr-heading').append(related);
      container.replaceChildren(el);
      const canvas = el.querySelector('canvas');
      window.Sprites?.draw(canvas.getContext('2d'), trial.icon, 11, 11, { t: 0, shadow: false });
      const board = el.querySelector('.tr-board');
      const msg = el.querySelector('.tr-msg');
      const control = (name) => el.querySelector(`[data-trial="${name}"]`);
      let state = trial.initial(),
        solved = false,
        notified = false;
      const feedback = (kind = '', text = '') => {
        msg.dataset.kind = kind;
        msg.textContent = text;
      };
      function paint() {
        const animate = motion() && !matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.classList.toggle('tr-still', !animate);
        const pieces = '.tr-car, .tr-meter i';
        const old = animate ? Array.from(board.querySelectorAll(pieces), (n) => n.getBoundingClientRect()) : [];
        board.innerHTML = trial.view(state);
        // Apply numeric positions through CSSOM before measuring the next animation frame.
        trial.layout?.(board, state);
        if (old.length) {
          board.querySelectorAll(pieces).forEach((node, i) => {
            const end = node.getBoundingClientRect();
            const dx = old[i].left - end.left,
              scale = old[i].width / end.width;
            if ((dx || scale !== 1) && end.width) {
              node.animate([{ transform: `translateX(${dx}px) scaleX(${scale})` }, { transform: 'none' }], {
                duration: dx ? 290 : 180,
                easing: 'cubic-bezier(.2,.75,.55,1)',
              });
            }
          });
        }
      }
      function finish() {
        solved = true;
        el.classList.add('tr-done');
        board.querySelectorAll('button,input').forEach((node) => {
          node.disabled = true;
        });
        feedback('won', '★ ' + trial.won);
        control('hint').hidden = true;
        control('reset').textContent = t('再玩一次', 'Replay');
        control('submit').textContent = t('完成', 'Done');
        if (!notified) {
          notified = true;
          complete(id);
        }
      }
      function reset() {
        solved = false;
        state = trial.initial();
        el.classList.remove('tr-done');
        feedback();
        control('hint').hidden = false;
        control('reset').textContent = t('重置', 'Reset');
        control('submit').textContent = t('验证答案', 'Check');
        paint();
      }

      el.addEventListener('click', (event) => {
        const btn = event.target.closest('button[data-trial]');
        if (!btn || btn.disabled) return;
        const [action, key] = btn.dataset.trial.split(':');
        if (action === 'back' || (solved && action === 'submit')) return close();
        if (action === 'reset') return reset();
        if (solved) return;
        if (action === 'hint') return feedback('hint', trial.hint);
        if (action === 'submit') {
          if (trial.test(state)) finish();
          else feedback('wrong', trial.wrong);
          return;
        }
        const active = document.activeElement === btn;
        trial.pick(state, Number(key), action);
        if (msg.dataset.kind === 'wrong') feedback();
        paint();
        // The board is redrawn on every move. Keep the keyboard in the game.
        if (active) {
          let next = control(btn.dataset.trial);
          if (action === 'drop') next = control('take:' + key);
          if (next?.disabled && id === 'grove') {
            next = control((action === 'plus' ? 'minus:' : 'plus:') + key);
          }
          if (next?.disabled)
            next = board.querySelector(
              '.tr-keys button:not(:disabled), button:not(:disabled):not([data-trial=undo])',
            );
          (next || control('submit')).focus({ preventScroll: true });
        }
      });

      // The chart and keyboard-accessible range control share one waterline.
      // Keep both elements mounted while the pointer is captured.
      if (id === 'voyage') {
        function moveWaterline(n) {
          state[0] = n;
          if (msg.dataset.kind === 'wrong') feedback();
          board.querySelector('input').value = n;
          board.querySelector('output').textContent = '30, ' + n;
          board.querySelector('.tr-waterline').setAttribute('d', 'M25 ' + (104 - n * 10) + 'H193');
          control('minus').disabled = n === 0;
          control('plus').disabled = n === 10;
        }
        function drag(event) {
          if (solved || !event.isPrimary || event.button > 0) return;
          const chart = event.target.closest('svg');
          if (!chart) return;
          if (event.type === 'pointerdown') chart.setPointerCapture(event.pointerId);
          else if (!chart.hasPointerCapture(event.pointerId)) return;
          const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(
            chart.getScreenCTM().inverse(),
          );
          moveWaterline(Math.max(0, Math.min(10, Math.round((104 - position.y) / 10))));
        }
        board.addEventListener('pointerdown', drag);
        board.addEventListener('pointermove', drag);
        board.addEventListener('input', (event) => {
          if (!solved) moveWaterline(event.target.valueAsNumber);
        });
      }
      paint();
    }

    destroy() {
      this.el?.remove();
      this.el = null;
    }
  };
})();
