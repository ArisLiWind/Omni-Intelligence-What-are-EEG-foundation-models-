(() => {
  const products = {
    brand: {
      title: '全域智能｜Omni Intelligence',
      headline: '让 AI 读懂大脑',
      intro: 'Understand Human Beyond Words',
      manual: 'brand.html',
      sections: [
        ['01', '让 AI 读懂大脑', 'Understand Human Beyond Words', '', null, 'signal'],
        ['02', 'Omni-EEG 基座大模型', '', '', null, 'network'],
        ['2.1', '大规模神经数据', '', '', null, 'matrix'],
        ['2.2', '模型能力', '', '', null, 'signal'],
        ['2.3', '模型 API', '', '', null, 'interface'],
        ['2.4', '模型私有化与端侧部署', '', '', null, 'network'],
        ['2.5', '模型场景适配与微调', '', '', null, 'stages'],
        ['2.6', 'Omni Agents', '', '', null, 'network'],
        ['2.7', 'OmniEEG-Bench 性能评测', '', '', null, 'benchmark'],
        ['03', 'Omni Data｜脑机接口数据产品与服务', '', '', null, 'matrix'],
        ['3.1', '高质量脑机接口数据工厂', '', '', null, 'matrix'],
        ['3.2', '脑机接口数据采集与管理平台', '', '', null, 'interface'],
        ['3.3', '脑机接口数据中心建设服务', '', '', null, 'infrastructure'],
        ['04', '关于全域智能', '', '', null, 'timeline'],
        ['4.1', '从 NCC Lab 到全域智能', '', '', null, 'timeline'],
        ['4.2', '核心团队', '', '', null, 'people'],
        ['4.3', '核心研究', '', '', null, 'network'],
        ['4.4', '科研成果', '', '', null, 'documents'],
        ['4.5', '知识产权', '', '', null, 'documents'],
        ['4.6', '荣誉资质', '', '', null, 'awards'],
        ['05', '产品生态', '', '', null, 'network'],
        ['5.1', '产品体系', '', '', null, 'stages'],
        ['5.2', '行业解决方案', '', '', null, 'matrix']
      ]
    },
    model: {
      title: 'Omni-EEG 基座大模型',
      intro: '从神经信号的统一表征出发，支持脑电解码、应用开发与模型评测。',
      manual: 'model.html',
      sections: [
        ['1.1', '模型能力', '神经信号解码', '面向跨人群、跨设备与跨场景的脑电解码，涵盖状态、反馈、意图与表征。', 'model-pages/neural-decoding.jpg'],
        ['1.2', '模型 API', '应用集成', '通过标准化接口将脑电模型能力接入应用。'],
        ['1.3', '模型私有化与端侧部署', '部署环境', '根据本地计算资源、数据安全要求和应用环境选择部署方式。'],
        ['1.4', '模型场景适配与微调', '下游任务适配', '结合目标任务、采集设备与场景数据开展模型适配和验证。'],
        ['', 'Omni Agents', '智能体应用', '探索基于神经信号理解能力的智能体应用。'],
        ['', 'OmniEEG-Bench 性能评测', '评测覆盖范围', '评测覆盖 14 个数据集、6 类任务与 58 项任务。']
      ]
    },
    data: {
      title: 'Omni Data｜脑机接口数据产品与服务',
      intro: '面向脑机接口科研、模型训练和数据集建设，提供数据生产、管理与服务。',
      manual: 'data.html',
      sections: [
        ['01', '高质量脑机接口数据工厂', '规模化数据生产', '面向模型训练与科研开展规模化、标准化的神经数据采集。', 'data-pages/pages-04-05.jpg'],
        ['02', '脑机接口数据采集与管理平台', '平台架构与生产流程', '在统一工作流中管理数据采集、标注与质量控制。', 'data-pages/pages-06-07.jpg'],
        ['03', '脑机接口数据中心建设服务', '建设及运营方案', '面向医疗机构、高校及科研机构提供数据中心建设方案。', 'data-pages/pages-08-09.jpg'],
        ['04', '脑机接口数据采集与治理服务', '服务流程与质量验收', '根据项目要求开展采集、清洗和治理，并按约定标准验收交付。', 'data-pages/pages-10-11.jpg']
      ]
    },
    hardware: {
      title: 'Omni Hardware｜脑机交互硬件',
      contents: '目录 Contents',
      intro: '用于采集脑电和表面肌电信号的设备及电极。',
      manual: 'hardware.html',
      sections: [
        ['01', '8 通道肌电采集手环', '表面肌电采集', '通过腕部佩戴采集八通道表面肌电信号。', 'hardware-pages/page-05.webp'],
        ['02', '便携式脑电采集系统', '便携式多通道采集', '提供 8、32 与 64 通道配置。', 'hardware-pages/page-07.webp'],
        ['03', '柔性电极', '神经电信号采集', '柔性电极用于神经电信号采集场景。', 'hardware-pages/page-09.webp'],
        ['04', '车载脑电头环', '驻车休息场景', '作为车载座椅助眠系统的可选配件，用于驻车休息场景。', 'hardware-pages/page-11.webp']
      ]
    }
  };

  const view = document.querySelector('#product-view');
  const print = document.querySelector('#product-print');
  const logo = document.querySelector('#view-logo');
  const theme = document.querySelector('#theme-button');
  const positions = new Map();
  let active;
  let book = false;
  let flip;
  let observer;
  let brainSize;

  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.textContent = dark ? 'Light' : 'Dark';
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  setTheme(localStorage.getItem('omni-theme') === 'dark');
  theme.onclick = () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    setTheme(dark);
    localStorage.setItem('omni-theme', dark ? 'dark' : 'light');
    view.querySelector('canvas')?.dispatchEvent(new Event('redraw'));
  };

  function brain(canvas) {
    const ctx = canvas.getContext('2d');
    let seed = 42;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const points = Array.from({ length: 8500 }, (_, i) => {
      const u = random() * 2 * Math.PI;
      const z = 2 * random() - 1;
      const r = Math.sqrt(1 - z * z);
      const fold = 1 + .065 * Math.sin(17 * u + 10 * z + 2 * Math.sin(13 * z));
      return [(i % 2 ? 1 : -1) * (.06 + .49 * r * Math.abs(Math.cos(u))) * fold,
        .73 * r * Math.sin(u) * fold, .43 * z * fold, random()];
    });
    let angle = .62;
    let tilt = .57;
    function draw() {
      const dpr = Math.min(devicePixelRatio, 2);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
      canvas.width = w;
      canvas.height = h;
      const scale = Math.min(w * .57, h * .92);
      const dark = document.documentElement.dataset.theme === 'dark';
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const [x, y, z, brightness] of points) {
        const across = x * ca - y * sa;
        const depth = x * sa + y * ca;
        ctx.globalAlpha = .19 + brightness * .59;
        ctx.fillStyle = brightness > .89 ? '#ff5500' : dark ? '#e2e2e2' : '#333';
        ctx.fillRect(w / 2 + across * scale, h / 2 - (z * ct + depth * st) * scale,
          dpr * (1 + brightness), dpr * (1 + brightness));
      }
    }
    canvas.onpointerdown = event => canvas.setPointerCapture(event.pointerId);
    canvas.onpointermove = event => {
      if (!canvas.hasPointerCapture(event.pointerId)) return;
      angle += event.movementX * .013;
      tilt = Math.max(-1.5, Math.min(1.5, tilt + event.movementY * .012));
      draw();
    };
    canvas.onkeydown = event => {
      const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!movement) return;
      event.preventDefault();
      angle += movement[0] * .12;
      tilt = Math.max(-1.5, Math.min(1.5, tilt + movement[1] * .12));
      draw();
    };
    canvas.addEventListener('redraw', draw);
    brainSize = new ResizeObserver(draw);
    brainSize.observe(canvas);
  }

  function artwork(title, asset) {
    return asset ? `<figure><img src="manuals/${asset}" alt="${title}原手册图版"><figcaption>原手册图版</figcaption></figure>` : '';
  }

  const topicDiagrams = {
    model: ['signal', 'interface', 'network', 'stages', 'network', 'benchmark'],
    data: ['matrix', 'interface', 'infrastructure', 'stages'],
    hardware: ['wristband', 'acquisition', 'electrode', 'headband']
  };
  const diagramLabels = {
    signal: '神经信号波形', network: '节点关系', matrix: '数据分组',
    interface: '界面结构', stages: '流程结构', benchmark: '评测矩阵',
    infrastructure: '设备与数据中心', timeline: '发展时间线', people: '团队成员布局',
    documents: '文档布局', awards: '资质陈列布局', wristband: '手环结构',
    acquisition: '便携式采集系统结构', electrode: '柔性电极结构', headband: '脑电头环结构'
  };
  const diagramPieces = {
    signal: 24, network: 5, matrix: 12, interface: 6, stages: 4, benchmark: 16,
    infrastructure: 3, timeline: 4, people: 3, documents: 3, awards: 3,
    wristband: 8, acquisition: 8, electrode: 8, headband: 4
  };

  function wireframe(kind) {
    return `<figure class="chapter-diagram"><div class="wire wire-${kind}" aria-hidden="true">
      ${Array.from({ length: diagramPieces[kind] }, (_, index) => `<i style="--index:${index}"></i>`).join('')}
      </div><figcaption>${diagramLabels[kind]}线框</figcaption></figure>`;
  }

  function chapterVisual(title, asset, diagram, index, includeArtwork = false) {
    return wireframe(diagram || topicDiagrams[active][index]) +
      (asset && includeArtwork ? `<details class="original-figure"><summary>查看原手册图版</summary>${artwork(title, asset)}</details>` : '');
  }

  function directory(product, links) {
    return `<ol class="chapter-list ${product.sections.length > 15 ? 'long-directory' : ''}">${product.sections.map(([number, title], index) => {
      const label = `${number ? `<span>${number}</span> ` : ''}${title}`;
      return `<li class="${number.includes('.') ? 'subchapter' : ''}">${links
        ? `<a href="#section-${index}" data-section="${index}">${label}</a>` : label}</li>`;
    }).join('')}</ol>`;
  }

  function page(side, content) {
    return `<div class="a4-page ${side}"><div class="a4-content">${content}</div></div>`;
  }

  function pages(product) {
    return page('left', `<h1>${product.title}</h1><p>${product.intro}</p>`) +
      page('right', `<h2>${product.contents || '目录'}</h2>${directory(product, false)}`) +
      product.sections.map(([number, title, detail, copy, asset, diagram], index) =>
        page('left', `<p class="chapter-number">${number}</p><h2>${title}</h2>`) +
        page('right', `<h3>${detail || title}</h3>${copy ? `<p>${copy}</p>` : ''}${chapterVisual(title, asset, diagram, index)}`)).join('');
  }

  function render(section) {
    observer?.disconnect();
    brainSize?.disconnect();
    flip?.destroy();
    flip = null;
    document.body.classList.toggle('product-active', Boolean(active));
    document.body.classList.toggle('book-active', Boolean(active && book));
    view.hidden = !active;
    logo.disabled = !active;
    logo.setAttribute('aria-label', active ? `Omni Intelligence · 切换到${book ? '网页阅读' : '画册翻页'}` : 'Omni Intelligence');
    logo.title = active ? (book ? '切换到网页阅读' : '切换到画册翻页') : '';
    if (!active) {
      view.replaceChildren();
      print.replaceChildren();
      return;
    }
    const product = products[active];
    print.innerHTML = pages(product);
    const legacy = `<a class="archive-link" href="manuals/${product.manual}">查看原版产品手册</a>`;
    if (book) {
      view.innerHTML = `<div class="product-book-toolbar">
        <label>目录 <select aria-label="跳转到章节"><option value="-1">${product.title}</option>
        ${product.sections.map(([number, title], index) => `<option value="${index}">${number} ${title}</option>`).join('')}</select></label>
        <button type="button" data-page="previous" aria-label="上一页">‹</button>
        <output aria-live="polite"></output>
        <button type="button" data-page="next" aria-label="下一页">›</button>
        <button type="button" data-print>打印 A4</button>
      </div><div class="product-book-stage"><div class="product-book">${print.innerHTML}</div></div>${legacy}`;
      const holder = view.querySelector('.product-book');
      const select = view.querySelector('select');
      const previous = view.querySelector('[data-page="previous"]');
      const next = view.querySelector('[data-page="next"]');
      flip = new St.PageFlip(holder, {
        width: 794, height: 1123, minWidth: 250, minHeight: 354, maxWidth: 794, maxHeight: 1123,
        size: 'stretch', startPage: (section + 1) * 2, showCover: false, mobileScrollSupport: false
      });
      const update = () => {
        const index = flip.getCurrentPageIndex();
        const chapter = Math.floor(index / 2) - 1;
        positions.set(active, chapter);
        select.value = chapter;
        const lastVisible = Math.min(index + (flip.getOrientation() === 'landscape' ? 2 : 1), holderPages.length);
        view.querySelector('output').value = `${index + 1}${lastVisible > index + 1 ? '–' + lastVisible : ''} / ${holderPages.length}`;
        previous.disabled = index === 0;
        next.disabled = lastVisible === holderPages.length;
      };
      const holderPages = [...holder.children];
      flip.loadFromHTML(holderPages);
      flip.on('flip', update);
      flip.on('changeOrientation', update);
      previous.onclick = () => flip.flipPrev();
      next.onclick = () => flip.flipNext();
      select.onchange = () => flip.turnToPage((Number(select.value) + 1) * 2);
      view.querySelector('[data-print]').onclick = () => window.print();
      update();
      return;
    }
    view.innerHTML = `<div class="research-hero">
      <div class="hero-copy">${product.headline ? `<p class="hero-product">${product.title}</p>` : ''}
      <h1>${product.headline ? '让 <em>AI</em><br>读懂大脑' : product.title}</h1><p>${product.intro}</p>
      <button type="button" data-section="0" class="walkthrough">开始阅读 <span aria-hidden="true">↓</span></button></div>
      <figure><canvas tabindex="0" aria-label="脑部概念可视化。可拖动或使用方向键旋转。"></canvas>
      <figcaption>脑部概念示意 · 拖动或用方向键旋转</figcaption></figure>
    </div><article class="research-layout">${active === 'hardware' ? `<div class="inline-contents"><h2>${product.contents}</h2>${directory(product, true)}</div>` : ''}
    ${product.sections.map(([number, title, detail, copy, asset, diagram], index) => {
      const subchapter = number.includes('.') && active === 'brand';
      const heading = subchapter ? 'h3' : 'h2';
      return `<section id="section-${index}" data-chapter="${index}" class="research-chapter ${subchapter ? 'research-subchapter' : ''}">
        <div class="chapter-copy">${number ? `<p class="chapter-number">${number}</p>` : ''}
        <${heading}>${title}</${heading}>${detail ? `<p class="chapter-detail">${detail}</p>` : ''}
        ${copy ? `<p>${copy}</p>` : ''}</div>
        ${chapterVisual(title, asset, diagram, index, true)}</section>`;
    }).join('')}
    ${legacy}</article>`;
    brain(view.querySelector('canvas'));
    const chapters = [...view.querySelectorAll('[data-chapter]')];
    const go = (index, behavior = 'instant') => chapters[index]?.scrollIntoView({ block: 'start', behavior });
    view.querySelectorAll('[data-section]').forEach(link => link.onclick = event => {
      event.preventDefault();
      positions.set(active, Number(link.dataset.section));
      go(Number(link.dataset.section), matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
    });
    observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (current) {
        const index = Number(current.target.dataset.chapter);
        positions.set(active, index);
        view.querySelectorAll('[data-section]').forEach(link => {
          if (Number(link.dataset.section) === index) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-25% 0px -60% 0px' });
    chapters.forEach(chapter => observer.observe(chapter));
    observer.observe(view.querySelector('.research-hero'));
    view.querySelector('.research-hero').dataset.chapter = '-1';
    if (section >= 0) go(section);
  }

  logo.onclick = () => {
    const section = positions.get(active) ?? -1;
    book = !book;
    window.scrollTo(0, 0);
    render(section);
  };
  window.showProduct = key => {
    active = key;
    window.scrollTo(0, 0);
    render(positions.get(key) ?? -1);
  };
})();
