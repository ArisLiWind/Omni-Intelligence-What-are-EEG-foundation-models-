(() => {
  const book = document.body.dataset.book;
  const KEY = 'omni-product-edits-v1';
  const title = { brand: '企业品牌画册', model: 'Omni EEG 模型手册', data: 'Omni Data 数据手册', hardware: '全域智能硬件产品手册' }[book];
  let edits;
  try { edits = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { edits = {}; }
  const embedded = new URLSearchParams(location.search).has('embed');
  if (embedded) document.body.classList.add('embedded');

  const bar = document.createElement('nav');
  bar.className = 'manual-toolbar';
  bar.innerHTML = '<a href="../index.html">← 返回产品体系</a><strong></strong><span>点击页内文字直接编辑 · 自动保存</span><button type="button">下载修改备份</button>';
  bar.querySelector('strong').textContent = title;
  document.body.prepend(bar);
  const notifyParent = saved => {
    if (window.parent !== window) window.parent.postMessage({ type: 'omni-manual-height', height: document.documentElement.scrollHeight, saved }, '*');
  };
  const main = document.querySelector('main');
  const pages = [...main.children].filter(el => el.tagName === 'SECTION');
  const sourcePageCount = pages.length;
  const useFacingBlanks = window.innerWidth > 760;
  // 先决定要不要封底（基于原始页数，不受 tocBlank 插入影响）
  const sourceHasBackCover = book === 'hardware';
  const needBackCover = useFacingBlanks && sourcePageCount % 2 === 0 && !sourceHasBackCover;
  if (useFacingBlanks) {
    if (!sourceHasBackCover) {
      const tocBlank = document.createElement('section');
      tocBlank.className = 'blank-toc-page';
      main.insertBefore(tocBlank, pages[1]);
      pages.splice(1, 0, tocBlank);
    }
    pages[0].setAttribute('data-density', 'hard');
    if (sourceHasBackCover) pages[pages.length - 1].setAttribute('data-density', 'hard');
  }
  let backCover;
  if (needBackCover) {
    backCover = document.createElement('section');
    backCover.className = 'generated-back-cover';
    backCover.innerHTML = '<div class="back-cover-wordmark">Omni Intelligence</div><p>Understand Human Beyond Words</p>';
    main.append(backCover);
    pages.push(backCover);
  }
  const candidates = [...main.querySelectorAll('h1,h2,h3,p,span,b,strong,small,li,.chapter')].filter(el => el.textContent.trim() && !el.closest('svg'));
  // The previous brand cover used the first three text edit keys.
  const textKeyOffset = book === 'brand' && pages[0].querySelector('.cover-art') ? 3 : 0;
  candidates.forEach((el, index) => {
    if (el.closest('[contenteditable="true"],[data-static]')) return;
    const key = `${book}-${index + textKeyOffset}`;
    el.dataset.edit = key;
    el.contentEditable = 'true';
    el.spellcheck = false;
    if (Object.prototype.hasOwnProperty.call(edits, key)) {
      el.textContent = edits[key];
      if (el.classList.contains('pdf-line')) el.classList.add('is-edited');
    }
  });
  const svgLabels = [...main.querySelectorAll('svg text,svg tspan')].filter(el => {
    if (el.tagName.toLowerCase() === 'tspan') return el.textContent.trim();
    return [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
  });
  svgLabels.forEach((label, index) => {
    const key = `${book}-svg-${index}`;
    label.dataset.editSvg = key;
    label.style.cursor = 'text';
    if (Object.prototype.hasOwnProperty.call(edits, key)) setSvgText(label, edits[key]);
  });
  function setSvgText(label, value) {
    const direct = [...label.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
    if (direct) direct.nodeValue = value;
    else label.textContent = value;
  }
  function save(key, value) {
    edits[key] = value;
    localStorage.setItem(KEY, JSON.stringify(edits));
    bar.querySelector('span').textContent = '已自动保存到此浏览器';
    notifyParent(true);
  }
  document.addEventListener('focusout', event => {
    const target = event.target.closest?.('[data-edit]');
    if (target) {
      save(target.dataset.edit, target.innerText);
      if (target.classList.contains('pdf-line')) target.classList.add('is-edited');
    }
  });
  document.addEventListener('paste', event => {
    if (!event.target.closest?.('[contenteditable="true"]')) return;
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  });
  document.addEventListener('click', event => {
    const label = event.target.closest?.('[data-edit-svg]');
    if (!label) return;
    event.stopPropagation();
    const box = label.getBoundingClientRect();
    const style = getComputedStyle(label);
    const field = document.createElement('span');
    field.contentEditable = 'true';
    field.className = 'svg-inline-editor';
    field.textContent = [...label.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
    Object.assign(field.style, { left: `${box.left + scrollX}px`, top: `${box.top + scrollY}px`, minWidth: `${Math.max(box.width, 28)}px`, minHeight: `${Math.max(box.height, 18)}px`, fontFamily: style.fontFamily, fontSize: style.fontSize, fontWeight: style.fontWeight, color: style.fill === 'none' ? '#171717' : style.fill });
    document.body.append(field);
    field.focus();
    field.addEventListener('blur', () => {
      const value = field.innerText.trim();
      if (value) {
        document.querySelectorAll(`[data-edit-svg="${label.dataset.editSvg}"]`).forEach(node => setSvgText(node, value));
        save(label.dataset.editSvg, value);
      }
      field.remove();
    }, { once: true });
    field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); field.blur(); } });
  });
  bar.querySelector('button').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(edits, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `omni-${book}-edits.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  });

  const controls = document.createElement('div');
  controls.className = 'book-controls';
  controls.innerHTML = '<button type="button" class="previous" aria-label="上一页">‹</button><span class="page-status" aria-live="polite"></span><button type="button" class="next" aria-label="下一页">›</button>';
  main.after(controls);
  const stage = document.createElement('div');
  stage.className = 'book-stage';
  const holder = document.createElement('div');
  holder.className = 'flipbook';
  pages.forEach(page => holder.append(page));
  stage.append(holder);
  main.replaceChildren(stage);

  const flip = new St.PageFlip(holder, {
    startPage: Math.min(Math.max(0, Number(new URLSearchParams(location.search).get('page')) || 0), pages.length - 1),
    width: 794, height: 1123, size: 'stretch', minWidth: 300, maxWidth: 794,
    minHeight: 424, maxHeight: 1123, drawShadow: true, flippingTime: 850,
    usePortrait: !useFacingBlanks, autoSize: true, maxShadowOpacity: 0.4, showCover: true,
    mobileScrollSupport: true, disableFlipByClick: false
  });
  flip.loadFromHTML(pages);
  function nextPage() {
    flip.flipNext();
  }
  function previousPage() {
    flip.flipPrev();
  }
  document.addEventListener('mousedown', event => {
    const editable = event.target.closest?.('[data-edit],[data-edit-svg]');
    if (editable) event.stopPropagation();
  }, true);
  document.addEventListener('touchstart', event => {
    if (event.target.closest?.('[data-edit],[data-edit-svg]')) event.stopPropagation();
  }, true);
  const status = controls.querySelector('.page-status');
  const lastPrintPage = pages.at(-1).dataset.printPage;
  const updateStatus = () => {
    const current = flip.getCurrentPageIndex();
    backCover?.classList.toggle('is-visible', current === pages.length - 1);
    if (lastPrintPage) {
      const currentPage = pages[current];
      const nextPage = pages[current + 1];
      const facingArtwork = useFacingBlanks && flip.getOrientation() === 'landscape' &&
        currentPage.classList.contains('data-art-left');
      const range = facingArtwork ? '–' + nextPage.dataset.printPage : '';
      const pageLabel = currentPage.dataset.printPage || nextPage.dataset.printPage;
      status.textContent = `${pageLabel}${range} / ${lastPrintPage}`;
      notifyParent(false);
      return;
    }
    const firstPage = sourceHasBackCover ? current + 1 : useFacingBlanks ? current <= 1 ? 1 : current <= 3 ? 2 : current - 1 : current + 1;
    const visible = sourceHasBackCover ? (useFacingBlanks && flip.getOrientation() === 'landscape' && current > 0 && current + 1 < sourcePageCount ? 2 : 1) : (useFacingBlanks && flip.getOrientation() === 'landscape' && current >= 4 && firstPage + 1 <= sourcePageCount ? 2 : 1);
    const first = backCover && current === pages.length - 1 ? '封底' : String(firstPage).padStart(2, '0');
    const second = visible === 2 ? '–' + String(firstPage + 1).padStart(2, '0') : '';
    status.textContent = `${first}${second} / ${String(sourcePageCount).padStart(2, '0')}`;
    notifyParent(false);
  };
  flip.on('flip', updateStatus);
  flip.on('changeOrientation', updateStatus);
  flip.on('init', updateStatus);
  controls.querySelector('.previous').addEventListener('click', previousPage);
  controls.querySelector('.next').addEventListener('click', nextPage);
  document.addEventListener('keydown', event => {
    if (event.target.closest?.('[contenteditable="true"],input,textarea')) return;
    if (event.key === 'ArrowLeft') previousPage();
    if (event.key === 'ArrowRight') nextPage();
  });
  window.addEventListener('resize', () => {
    if ((window.innerWidth > 760) !== useFacingBlanks) location.reload();
    else notifyParent(false);
  });
  document.fonts?.ready.then(() => notifyParent(false));
  new ResizeObserver(() => notifyParent(false)).observe(stage);

  fetch('../edits.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : {}).then(remote => {
    document.querySelectorAll('[data-edit]').forEach(el => {
      const key = el.dataset.edit;
      if (!Object.prototype.hasOwnProperty.call(edits, key) && Object.prototype.hasOwnProperty.call(remote, key)) {
        el.textContent = remote[key];
        if (el.classList.contains('pdf-line')) el.classList.add('is-edited');
      }
    });
    document.querySelectorAll('[data-edit-svg]').forEach(label => {
      const key = label.dataset.editSvg;
      if (!Object.prototype.hasOwnProperty.call(edits, key) && Object.prototype.hasOwnProperty.call(remote, key)) setSvgText(label, remote[key]);
    });
  }).catch(() => {});
})();
