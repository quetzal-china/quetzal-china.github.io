// Public, hand-picked work. Keep the order in sync with assets/art/projects.webp.
(() => {
  'use strict';
  const github = 'https://github.com/quetzal-china';
  const email = 'liuyuxin070805@163.com';
  const projects = [
    {
      id: 'harbor',
      island: ['风铃港', 'Bellport'],
      repo: 'KnowledgeHub',
      stack: 'Python · Scrapy · FastAPI',
      intro: [
        '用一句话检索 arXiv 和知乎，把资料整理成 Obsidian 笔记。',
        'Search arXiv and Zhihu in plain language and save the results as Obsidian notes.',
      ],
      detail: [
        '先让模型把问题拆成检索词，再对照不同来源的观点，输出带图表的 Markdown 或 PDF 报告。',
        'A language model turns your question into search terms, compares sources and builds a Markdown or PDF report with charts.',
      ],
    },
    {
      id: 'grove',
      island: ['回声林', 'Echo Grove'],
      repo: 'cgscope-mcp',
      stack: 'Python · Linux · MCP',
      intro: [
        '输入进程 ID，查出哪一层 cgroup 限制了它的 CPU 和内存。',
        'Trace a Linux process’s CPU and memory limits to the cgroup that sets them.',
      ],
      detail: [
        '进程所在的组可能显示无限制，父组却只分到 512 MiB。用命令行或只读 MCP 工具逐层查到配置文件。',
        'A worker may look unrestricted while its parent caps memory at 512 MiB. The CLI and read-only MCP tool point to the file responsible.',
      ],
    },
    {
      id: 'summit',
      island: ['星落峰', 'Starfall Peak'],
      repo: 'bohr-research-skills',
      name: ['科研工作台', 'Research Workbench'],
      stack: 'Python · HTML · JavaScript',
      intro: [
        '回看一篇论文为何被排除，或查清一条实验读数是怎样换算的。',
        'See why a paper was excluded or how an experimental reading was converted.',
      ],
      detail: [
        '在浏览器中查看样例，或导入自己的 JSON，在本地逐行核对研究记录。',
        'Explore the examples or load your own JSON to check each record locally in your browser.',
      ],
      demo: 'https://quetzal-china.github.io/bohr-research-skills/',
    },
    {
      id: 'ruins',
      island: ['潮汐遗迹', 'Tidal Ruins'],
      repo: 'elevator_system_for_ros2',
      name: ['ROS 2 电梯调度', 'ROS 2 Elevator'],
      stack: 'C++ · ROS 2 · LOOK',
      intro: [
        '模拟多人同时叫梯，看看电梯该先停在哪一层。',
        'Simulate simultaneous elevator calls and decide which floor to serve next.',
      ],
      detail: [
        '通过 ROS 2 Action 发送乘梯请求。顺序模式按先来先服务运行，并发模式用 LOOK 算法沿途接送乘客。',
        'Send ride requests via ROS 2 actions. Compare a first-come, first-served queue with a LOOK scheduler that handles calls along the way.',
      ],
    },
    {
      id: 'beacon',
      island: ['灯塔之心', 'Beacon Core'],
      repo: 'InstantMath',
      stack: 'Kotlin · Android · DeepSeek',
      intro: [
        '在手机悬浮面板上把公式和中文拼成一道题，一键复制。',
        'Compose a math question with symbols and text in a floating Android panel.',
      ],
      detail: [
        '点一下就能插入常用数学片段。可以请 DeepSeek 补全题目，也可以直接复制到任意对话框。',
        'Tap to insert math snippets. Optionally ask DeepSeek to complete the question, then copy it into any chat.',
      ],
    },
    {
      id: 'voyage',
      island: ['逐星海', 'Starwake Sea'],
      repo: 'bohr-curve-digitize-skill',
      name: ['曲线数字化', 'Curve Digitizer'],
      stack: 'Python · NumPy · SVG',
      intro: [
        '从论文里的曲线图估读数据，导出 CSV 和可编辑的 SVG。',
        'Estimate values from a chart and export a CSV file and an editable SVG.',
      ],
      detail: [
        '用坐标轴信息标定图片，再提取折线或柱形。结果会标出像素误差和覆盖率，方便判断哪些读数值得复核。',
        'Axis metadata calibrates the image before the tool traces lines or bars. Pixel error and coverage estimates flag readings worth checking.',
      ],
    },
  ];

  // Merge dates are local to China (UTC+8).
  const changes = [
    [
      'glut23/webvtt-py',
      266,
      '2026-12-12',
      'code',
      '统一字幕时间戳的表示，让 75 分钟与 1 小时 15 分钟相等。',
      'Normalize subtitle timestamps so 75 minutes equals 1 hour and 15 minutes.',
    ],
    [
      'github/spec-kit',
      5801,
      '2026-12-12',
      'code',
      '让自更新命令在缓存目录迁移后仍能识别 uvx 环境。',
      'Detect uvx environments after the cache directory moves.',
    ],
    [
      'ESSS/pytest-regressions',
      276,
      '2026-12-11',
      'code',
      '比较 YAML 数据结构，避免缩进或引号变动导致回归测试失败。',
      'Compare YAML structure so formatting changes no longer fail regression tests.',
    ],
    [
      'jinzhongjia/zig-analyzer',
      586,
      '2026-12-11',
      'code',
      '光标停在数字开头时也能触发代码补全。',
      'Offer code completion immediately before a numeric literal.',
    ],
    [
      'Minireel/HGhub',
      141,
      '2026-12-11',
      'code',
      '播放列表改名后，从原来的分集和进度继续播放。',
      'Resume the original episode after a playlist is renamed.',
    ],
    [
      'Unidata/cftime',
      449,
      '2026-12-11',
      'code',
      '修复参考日期解析时因浮点舍入丢失一微秒的问题。',
      'Preserve microseconds when parsing fractional seconds in reference dates.',
    ],
    [
      'libuv/libuv',
      5507,
      '2026-12-11',
      'docs',
      '修复 API 文档里没有显示的 uv_sleep 函数示例。',
      'Restore the missing C example for uv_sleep in the API reference.',
    ],
    [
      'QwenLM/qwen-code',
      19864,
      '2026-12-10',
      'docs',
      '说明 qwen mcp list 独立探测的 10 秒连接时限。',
      'Document the 10-second connection deadline for the standalone qwen mcp list probe.',
    ],
  ];

  const external = 'target="_blank" rel="noopener noreferrer"';
  const icon = (name) => window.icon(name);
  const outbound =
    '<svg class="pf-out" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M4 0h8v8h-2V4H8V2H4zM8 4v2H6V4zM6 6v2H4V6zM4 8v2H2V8zM2 10v2H0v-2z"/></svg>';

  function profile(t) {
    const areas = [
      [
        ['智能体工具', 'Agent tools'],
        [
          '我把文献检索、数据清洗和引文核验拆成独立工具，让人能回到原始记录，检查每一步的结果。',
          'I build tools for literature search, data cleaning and citation checks so researchers can trace results back to the original records.',
        ],
        'Python · MCP · FastAPI',
      ],
      [
        ['系统性能', 'Systems'],
        [
          '我在 Linux 上追踪进程的资源限制，也用昇腾 CANN 开发自定义算子，研究推理过程中的性能瓶颈。',
          'I trace resource limits on Linux, write custom operators with Ascend CANN and investigate bottlenecks in model inference.',
        ],
        'Linux · C++ · CANN',
      ],
      [
        ['机器人控制', 'Robotics'],
        [
          '我做过篮球机器人的行为状态机和导航调试，也参与多机器人协同控制，从仿真一直调到实车。',
          'I’ve worked on behavior state machines and navigation for basketball robots, and tested multi-robot coordination in simulation and on hardware.',
        ],
        'C++ · ROS 2 · Python',
      ],
    ];
    return `<div class="pf-profile">
      <aside class="pf-id pf-box">
        <div class="pf-coast" aria-hidden="true">${icon('bird')}${icon('spark')}${icon('spark')}</div>
        <div class="pf-idbody">
          <h3>Yuxin Liu</h3>
          <a class="pf-handle" href="${github}" ${external}>${icon('github')} @quetzal-china ${outbound}</a>
          <p>${t('西北工业大学 · 软件学院', 'School of Software, Northwestern Polytechnical University')}</p>
          <a class="pf-btn pf-main" href="mailto:${email}">${icon('heart')}${t('给我写信', 'Email me')}</a>
          <span class="pf-address">${email}</span>
        </div>
      </aside>
      <div class="pf-bio">
        <h3>${t('你好，我是 Quetzal。', 'Hi, I’m Quetzal.')}</h3>
        <p>${t('我是一名软件工程本科生，喜欢写工具解决身边的问题。手机上打公式太麻烦，我就做了一个悬浮输入面板。Linux 进程明明显示「无限制」却耗尽了内存，我就写了个工具追查限制来自哪里。', 'I’m a software engineering undergraduate. My projects often start with a frustration, like typing math on a phone or figuring out why an “unlimited” Linux process keeps running out of memory.')}</p>
        <p>${t('我在寻找 AI 工程和系统开发方向的实习机会，欢迎聊聊项目或开源合作。', 'I’m open to internships in AI engineering and systems development. I’d love to hear about your projects or open-source ideas.')}</p>
        <div class="pf-selector" role="group" aria-label="${t('研究方向', 'Areas of interest')}">
          ${areas.map(([title], i) => `<button type="button" class="pf-btn" data-area="${i}" aria-pressed="${i === 0}" aria-controls="pf-area-${i}">${t(...title)}</button>`).join('')}
        </div>
        <div class="pf-interests" aria-live="polite">
          ${areas.map(([, description, stack], i) => `<section id="pf-area-${i}" ${i ? 'hidden' : ''}><p>${t(...description)}</p><b>${stack}</b></section>`).join('')}
        </div>
        <div class="pf-links">
          <button type="button" class="pf-btn" data-goto="projects">${icon('chest')}${t('项目工坊', 'Projects')}</button>
          <button type="button" class="pf-btn" data-goto="contributions">${icon('branch')}${t('开源足迹', 'Open source')}</button>
        </div>
      </div>
    </div>`;
  }

  function gallery(t) {
    return `<div class="pf-grid">${projects
      .map((project, n) => {
        const { id, repo, stack, demo } = project;
        const name = project.name ? t(...project.name) : repo;
        const island = t(...project.island);
        return `<article class="pf-card pf-box">
        <button type="button" class="pf-flip" aria-expanded="false" aria-controls="pf-${id}" aria-label="${t('项目详情', 'Project details')} · ${name}">
          <span class="pf-art pf-art-${id}" aria-hidden="true"><span class="pf-island"><b>0${n + 1}</b> ${island}</span></span>
          <span class="pf-caption" ${!project.name ? 'lang="en"' : ''}>${name}<span class="pf-toggle" aria-hidden="true"></span></span>
        </button>
        <div class="pf-back" id="pf-${id}" hidden>
          <b>${stack}</b><p>${t(...project.detail)}</p>
          ${demo ? `<a href="${demo}" ${external}>${t('打开在线演示', 'Open live demo')} ${outbound}</a>` : ''}
        </div>
        <p class="pf-intro">${t(...project.intro)}</p>
        <div class="pf-actions">
          <a class="pf-btn" aria-label="GitHub · ${repo}" href="${github}/${repo}" ${external}>${icon('github')}GitHub</a>
          <button type="button" class="pf-btn pf-main" data-trial="${id}" aria-label="${t('挑战', 'Play')} · ${island}">${icon('play')}${t('开始挑战', 'Play trial')}</button>
        </div>
      </article>`;
      })
      .join('')}</div>
    <div class="pf-foot"><button type="button" class="pf-btn" data-atlas>${icon('map')}${t('查看地图', 'View map')}</button>
    <a class="pf-link" href="${github}?tab=repositories" ${external}>${t('全部仓库', 'All repositories')} ${outbound}</a></div>`;
  }

  function contributions(t) {
    const filters = { all: t('全部', 'All'), code: t('代码', 'Code'), docs: t('文档', 'Docs') };
    return `<div class="pf-tools">
      <div class="pf-selector" role="group" aria-label="${t('筛选贡献类型', 'Filter contributions')}">
        ${Object.entries(filters)
          .map(
            ([key, name]) =>
              `<button type="button" class="pf-btn" data-filter="${key}" aria-pressed="${key === 'all'}">${name}</button>`,
          )
          .join('')}
      </div>
      <p class="pf-count" aria-live="polite">${icon('branch')}${t('精选合并记录', 'Selected merges')} <b>${changes.length}</b></p>
    </div>
    <ol class="pf-log">${changes
      .map(
        ([repo, number, date, type, zh, en]) => `
      <li data-category="${type}">
        <a href="https://github.com/${repo}/pull/${number}" ${external}>
          <time datetime="${date}">${date.replaceAll('-', '.')}</time>
          <span class="pf-entry">
            <strong>${repo.split('/')[1]} <b>#${number}</b></strong>
            <span>${t(zh, en)}</span>
          </span>
          <span class="pf-kind">${filters[type]}</span>${outbound}
        </a>
      </li>`,
      )
      .join('')}</ol>
    <div class="pf-foot"><a class="pf-link" href="https://github.com/search?q=is%3Apr+is%3Amerged+author%3Aquetzal-china+is%3Apublic&amp;type=pullrequests" ${external}>${icon('github')}${t('查看所有已合并的 PR', 'All merged pull requests')} ${outbound}</a></div>`;
  }

  window.renderPortfolio = (container, page, lang, handlers) => {
    const t = (zh, en) => (lang === 'en' ? en : zh);
    const view = document.createElement('div');
    view.className = 'pf';
    view.lang = t('zh-CN', 'en');
    view.innerHTML = { profile, projects: gallery, contributions }[page](t);
    view.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const { trial, goto, atlas, area, filter } = button.dataset;
      if (trial) return handlers.trial(trial);
      if (goto) return handlers.goto(goto);
      if (atlas !== undefined) return handlers.atlas();
      if (button.classList.contains('pf-flip')) {
        const more = button.nextElementSibling;
        button.setAttribute('aria-expanded', String(more.hidden));
        more.hidden = !more.hidden;
        button.querySelector('.pf-art').hidden = !more.hidden;
      }
      if (area || filter) {
        button.parentElement
          .querySelectorAll('button')
          .forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      }
      if (area) {
        view
          .querySelectorAll('.pf-interests section')
          .forEach((item) => (item.hidden = item.id !== button.getAttribute('aria-controls')));
      }
      if (filter) {
        const items = view.querySelectorAll('[data-category]');
        items.forEach((item) => (item.hidden = filter !== 'all' && filter !== item.dataset.category));
        view.querySelector('.pf-count b').textContent = view.querySelectorAll(
          '[data-category]:not([hidden])',
        ).length;
      }
    });
    container.replaceChildren(view);
  };
})();
