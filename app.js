(() => {
  const tabs = {
    brand: { title: '全域智能企业品牌画册', file: 'brand.html' },
    model: { title: 'Omni EEG 脑机接口基座大模型手册', file: 'model.html' },
    data: { title: 'Omni Data 脑机接口数据手册', file: 'data.html' },
    hardware: { title: 'Omni 硬件与采集介绍', file: 'hardware.html' }
  };
  const frame = document.querySelector('#manual-frame');
  const state = document.querySelector('#save-state');
  const dialog = document.querySelector('#sync-dialog');
  const repoInput = document.querySelector('#repo-input');
  const dirInput = document.querySelector('#dir-input');
  const tokenInput = document.querySelector('#token-input');
  const message = document.querySelector('#sync-message');
  const KEY = 'omni-product-edits-v1';

  function resizeFrame() {
    if (window.innerWidth > 760) frame.style.height = `${Math.max(600, window.innerHeight - document.querySelector('.site-header').offsetHeight - 20)}px`;
  }
  window.addEventListener('resize', resizeFrame);
  function openTab() {
    const selected = location.hash.slice(1);
    const key = Object.prototype.hasOwnProperty.call(tabs, selected) ? selected : 'brand';
    document.querySelectorAll('[data-tab]').forEach(tab => {
      if (tab.dataset.tab === key) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    const destination = `manuals/${tabs[key].file}?embed=1`;
    if (frame.getAttribute('src') !== destination) {
      frame.style.height = window.innerWidth <= 760 ? '700px' : `${Math.max(600, window.innerHeight - document.querySelector('.site-header').offsetHeight - 20)}px`;
      frame.setAttribute('src', destination);
      frame.title = tabs[key].title;
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    document.title = `${tabs[key].title}｜Omni Intelligence`;
  }
  window.addEventListener('hashchange', openTab);
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.data?.type !== 'omni-manual-height') return;
    if (window.innerWidth <= 760) frame.style.height = `${Math.max(440, event.data.height)}px`;
    if (event.data.saved) state.textContent = '已自动保存到此浏览器';
  });
  openTab();
  resizeFrame();

  function localEdits() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
  }
  function inferredRepo() {
    const match = location.hostname.match(/^([^.]+)\.github\.io$/);
    return match ? `${match[1]}/${location.pathname.split('/').filter(Boolean)[0]}` : '';
  }
  document.querySelector('#sync-button').addEventListener('click', () => {
    repoInput.value = sessionStorage.getItem('omni-repo') || inferredRepo() || 'ArisLiWind/Omni-Intelligence-What-are-EEG-foundation-models-';
    dirInput.value = sessionStorage.getItem('omni-dir') ?? '';
    tokenInput.value = sessionStorage.getItem('omni-token') || '';
    message.textContent = '';
    dialog.showModal();
  });
  document.querySelector('#download-button').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(localEdits(), null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'omni-edits-backup.json';
    link.click();
    URL.revokeObjectURL(link.href);
    message.textContent = '修改备份已下载。';
  });
  document.querySelector('#github-save-button').addEventListener('click', async () => {
    const repo = repoInput.value.trim();
    const directory = dirInput.value.trim().replace(/^\/+|\/+$/g, '');
    const token = tokenInput.value.trim();
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || (directory && !/^[\w.-]+(?:\/[\w.-]+)*$/.test(directory)) || !token) {
      message.textContent = '请填写完整的仓库、目录和令牌。';
      return;
    }
    sessionStorage.setItem('omni-repo', repo);
    sessionStorage.setItem('omni-dir', directory);
    sessionStorage.setItem('omni-token', token);
    message.textContent = '正在保存…';
    try {
      const path = directory ? `${directory}/edits.json` : 'edits.json';
      const endpoint = `https://api.github.com/repos/${repo}/contents/${path}`;
      const headers = { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' };
      const current = await fetch(endpoint, { headers });
      if (!current.ok && current.status !== 404) throw new Error(`读取仓库失败（${current.status}）`);
      const file = current.ok ? await current.json() : null;
      let remote = {};
      if (file?.content) {
        const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), char => char.charCodeAt(0));
        remote = JSON.parse(new TextDecoder().decode(bytes));
      }
      const combined = { ...remote, ...localEdits() };
      const data = new TextEncoder().encode(JSON.stringify(combined, null, 2) + '\n');
      let binary = '';
      data.forEach(byte => { binary += String.fromCharCode(byte); });
      const payload = { message: 'Update Omni product copy from inline editor', content: btoa(binary) };
      if (file?.sha) payload.sha = file.sha;
      const saved = await fetch(endpoint, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!saved.ok) throw new Error(`提交失败（${saved.status}）`);
      message.textContent = '已提交到 GitHub。网页发布更新后，其他设备可以看到修改。';
      state.textContent = '已提交到 GitHub';
    } catch (error) {
      message.textContent = `${error.message}。当前浏览器的自动保存仍有效，可下载备份。`;
    }
  });
})();
