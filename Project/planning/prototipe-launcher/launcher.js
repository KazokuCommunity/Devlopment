// Seluruh sesi, berkas dan pekerjaan disimulasikan di memori tab ini.
const find = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const dialog = find('dialog');
const profiles = { official: 'Profil resmi', custom: 'Profil kustom' };
const tasks = {
  install: { label: 'Pasang', size: 480, note: 'Belum terpasang · Versi 1.0.0' },
  update: { label: 'Perbarui', size: 96, note: 'Terpasang 0.9.0 · Server memerlukan 1.0.0' },
  repair: { label: 'Perbaiki', size: 4, note: 'Versi 1.0.0 · Satu mod inti perlu diperbaiki' }
};
let state;
let timer;

function reset(scenario) {
  clearInterval(timer);
  state = {
    support: scenario !== 'regular',
    profile: scenario === 'conflict' ? 'custom' : 'official',
    task: tasks[scenario],
    stage: 'idle',
    percent: 0,
    mod: 'enabled',
    conflict: scenario === 'conflict',
    logs: {}
  };
  showTab('mods');
  showPage('beranda');
}

function showPage(page) {
  for (const section of all('main > section')) section.hidden = section.id !== page;
  for (const button of all('nav button')) {
    if (button.dataset.page === page) {
      button.setAttribute('aria-current', 'page');
      find('#title').textContent = button.childNodes[1].textContent.trim();
    } else button.removeAttribute('aria-current');
  }
  render();
}

function showTab(tab) {
  for (const button of all('[data-tab]')) {
    const active = button.dataset.tab === tab;
    button.setAttribute('aria-pressed', String(active));
    find('#' + button.dataset.tab).hidden = !active;
  }
}

function render() {
  const { support, profile, task, stage, mod, logs } = state;
  const busy = ['active', 'paused', 'verifying'].includes(stage);
  const custom = profile === 'custom';
  const size = task ? task.size + ' MB' : '';
  const note = task ? task.note + ' · ' + size : 'Siap dimainkan · Versi 1.0.0';
  const status = {
    idle: 'Belum ada unduhan', active: 'Mengunduh', paused: 'Dijeda',
    verifying: 'Memeriksa berkas', done: 'Selesai', canceled: 'Unduhan dibatalkan'
  }[stage];

  for (const radio of all('[name=profile]')) {
    radio.checked = radio.value === profile;
    radio.disabled = radio.value === 'custom' && !support;
  }
  find('#chosen').textContent = find('#profileName').textContent = profiles[profile];
  find('#customInfo').textContent = !support ? 'Memerlukan Support' :
    mod === 'enabled' ? '1 mod tambahan aktif' : 'Tanpa mod tambahan aktif';
  find('#support').textContent = support ? 'Support aktif' : 'Pemain reguler';
  find('#warning').hidden = !custom;
  find('#primary span').textContent = stage === 'paused' ? 'Lanjutkan' :
    busy ? 'Lihat unduhan' : task ? task.label : 'Main';
  find('#primary use').setAttribute('href', task ? '#download' : '#play');
  find('#summary').textContent = busy ? status + ' · ' + size : note;
  find('#progressLink').hidden = stage !== 'paused';

  find('#extras').hidden = !custom;
  find('#extraStatus').textContent = mod === 'absent' ? 'Belum ditambahkan' :
    mod === 'disabled' ? 'Nonaktif' : state.conflict ? 'Versi tidak cocok' : 'Aktif';
  find('#toggleMod').textContent = mod === 'absent' ? 'Tambah mod' :
    mod === 'disabled' ? 'Aktifkan' : 'Nonaktifkan';
  find('#removeMod').hidden = mod === 'absent';
  find('#version').textContent = note;
  find('#repair').disabled = busy || Boolean(task && task !== tasks.repair);
  find('#logText').textContent = logs[profile]?.message || 'Belum ada sesi untuk profil ini.';
  find('#fallback').hidden = !logs[profile]?.failed;

  find('#transferTitle').textContent = status;
  find('#job').hidden = stage === 'idle' || stage === 'canceled';
  find('#jobInfo').textContent = task ? 'Berkas inti · ' + size : 'Versi 1.0.0 siap dimainkan';
  find('#pause').textContent = stage === 'paused' ? 'Lanjutkan' : 'Jeda';
  find('#pause').hidden = find('#cancel').hidden = !['active', 'paused'].includes(stage);
  find('#percent').hidden = !busy;
  showProgress();
}

function showProgress() {
  find('#progress').value = state.percent;
  find('#percent').textContent = find('#progressValue').textContent = state.percent + '%';
}

function startTransfer() {
  state.stage = 'active';
  showPage('unduhan');
  timer = setInterval(() => {
    if (state.stage === 'paused') return;
    if (state.stage === 'verifying') {
      clearInterval(timer);
      state.stage = 'done';
      state.task = null;
      render();
      return;
    }
    state.percent += 2;
    showProgress();
    if (state.percent === 100) {
      state.stage = 'verifying';
      render();
    }
  }, 240);
}

function play() {
  const failed = state.profile === 'custom' && state.conflict && state.mod === 'enabled';
  const profile = profiles[state.profile];
  const message = failed
    ? 'Cahaya Sakura memerlukan versi game lain. Nonaktifkan mod ini atau coba profil resmi. Semua tambahan tetap tersimpan.'
    : profile + ' berhasil terhubung ke server Kazoku dalam simulasi ini.';
  state.logs[state.profile] = { failed, message: profile + ' · Java 1.21.1 · NeoForge\n' + message };
  find('#resultTitle').textContent = failed ? 'Game gagal dimulai' : 'Berhasil masuk';
  find('#resultMessage').textContent = message;
  find('[value="finish"]').hidden = failed;
  find('[value="official"]').hidden = !failed;
  dialog.returnValue = '';
  dialog.showModal();
}

function useOfficial() {
  state.profile = 'official';
  showTab('mods');
  showPage('beranda');
}

for (const button of all('[data-page]')) button.onclick = () => showPage(button.dataset.page);
for (const button of all('[data-tab]')) button.onclick = () => showTab(button.dataset.tab);
for (const radio of all('[name=profile]')) {
  radio.onchange = () => {
    state.profile = radio.value;
    showTab('mods');
    render();
  };
}
find('#scenario').onchange = event => reset(event.target.value);
find('#primary').onclick = () => {
  if (!state.task) return play();
  if (state.stage === 'paused') state.stage = 'active';
  if (['active', 'verifying'].includes(state.stage)) return showPage('unduhan');
  startTransfer();
};
find('#repair').onclick = () => {
  state.task = tasks.repair;
  state.percent = 0;
  startTransfer();
};
find('#pause').onclick = () => {
  state.stage = state.stage === 'active' ? 'paused' : 'active';
  render();
};
find('#cancel').onclick = () => {
  clearInterval(timer);
  state.stage = 'canceled';
  state.percent = 0;
  showPage('beranda');
};
find('#toggleMod').onclick = () => {
  state.mod = state.mod === 'enabled' ? 'disabled' : 'enabled';
  render();
};
find('#removeMod').onclick = () => {
  state.mod = 'absent';
  render();
};
find('#fallback').onclick = useOfficial;
dialog.onclose = () => {
  if (dialog.returnValue === 'official') return useOfficial();
  if (dialog.returnValue === 'log') {
    showTab('log');
    showPage('profil');
  }
};
find('#scenario').value = 'ready';
reset('ready');
