const backgrounds = [
  ['space2-html', 'Space 2 (HTML)'],
  ['gemini-3-5-flash', 'gemini-3.5-flash'],
  ['sonnet-5', 'sonnet-5'],
  ['glm-5-2-max', 'glm-5.2_max'],
  ['minimax-m3', 'Minimax_M3'],
  ['qwen-3-7-max', 'Qwen_3.7_Max'],
  ['gemini-3-1-pro-v2', 'gemini3.1_pro_v2'],
  ['glm-5-2-max-v2', 'glm_5.2_max_v2'],
  ['gpt-5-6-luna', 'gpt_5.6_luna'],
  ['gpt-5-6-terra', 'gpt_5.6_terra'],
  ['deepseek-v4-pro', 'DeepSeek_v4_pro'],
  ['gpt-5-6-cosmos', 'gpt_5.6'],
  ['meta', 'Meta'],
  ['qwen-3-7-plus', 'Qwen3.7_plus'],
  ['composer-ember', 'composer_ember'],
  ['composer-nocturne', 'composer_nocturne'],
  ['hy3', 'Hy3'],
  ['opus-4-8', 'opus_4.8'],
  ['codex-5-3', 'codex_5.3'],
  ['mimo-v2', 'mimo_v2'],
  ['composicao-escura', 'composicao_escura'],
].map(([id, name]) => ({ id, name, path: `/background-previews/preview-${id}.html` }));

const custom = { id: 'avulso', name: 'HTML avulso' };
const templates = {
  visual: 'Melhore o visual mantendo a identidade do fundo. Dê mais profundidade às camadas e suavize as transições de cor e movimento.',
  performance: 'Otimize o fundo para celulares. Preserve o visual, ajuste o custo da renderização à tela e respeite prefers-reduced-motion.',
  remake: 'Refaça este fundo do zero, mantendo a direção visual como referência. Melhore a composição, o movimento e a leitura do conteúdo sobre o fundo.',
};
const sharedAssets = [
  [/<link\b[^>]*\bhref=["'](?:\/background-previews\/|\.\/)?iframe-shell\.css["'][^>]*>/gi, 'iframe-shell.css', 'style'],
  [/<script\b[^>]*\bsrc=["'](?:\/background-previews\/|\.\/)?composition-pieces\.js["'][^>]*>\s*<\/script>/gi, 'composition-pieces.js', 'script'],
];

const find = (id) => document.getElementById(id);
const gallery = find('gallery');
const search = find('search');
const code = find('code');
const stage = find('stage');
const viewer = find('viewer');
const originalSlot = find('original-slot');
const versionSlot = find('version-slot');
const promptDialog = find('prompt-dialog');
const promptSource = find('prompt-source');
const promptRequest = find('prompt-request');
const promptStatus = find('prompt-status');
const modeButtons = [...document.querySelectorAll('[data-mode][aria-pressed]')];
const drafts = new Map();
let agentBackgrounds = [];
let selected = backgrounds[0];
let mode = 'original';
let previewVersion = '';
let selectionNumber = 0;

function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function draftKey(background) {
  return `fundos:rascunho:${background.id}`;
}

async function readFile(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Falha ao abrir ${path}.`);
  return response.text();
}

async function inlineSharedAssets(html) {
  const replacements = await Promise.all(sharedAssets.map(async ([pattern, file, tag]) => {
    if (!Array.from(html.matchAll(pattern)).length) return null;
    const contents = await readFile(`/background-previews/${file}`);
    return [pattern, `<${tag}>\n${contents}\n</${tag}>`];
  }));
  for (const replacement of replacements) {
    if (!replacement) continue;
    const [pattern, markup] = replacement;
    html = html.replace(pattern, () => markup);
  }
  return html;
}

function unwrapHtml(input) {
  const html = input.trim();
  if (html.startsWith('<')) return html;
  return html.match(/(?:^|\n)[ \t]*```(?:html)?[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```[ \t]*(?=\r?\n|$)/i)?.[1] ?? html;
}

function renderGallery() {
  const query = search.value.trim().toLowerCase();
  const groups = [
    ['Originais', backgrounds],
    ['Fundos dos agentes', agentBackgrounds],
  ];
  const total = backgrounds.length + agentBackgrounds.length;
  let matches = 0;
  gallery.replaceChildren();
  for (const [title, entries] of groups) {
    const results = entries.filter(({ name, path, agentPath }) =>
      [name, path, agentPath].some((value) => value?.toLowerCase().includes(query)));
    if (!results.length) continue;
    matches += results.length;
    if (agentBackgrounds.length) {
      const heading = document.createElement('li');
      heading.className = 'gallery-group';
      heading.textContent = title;
      gallery.append(heading);
    }
    for (const background of results) appendGalleryEntry(background);
  }
  find('count').textContent = query ? `${matches}/${total}` : total;
  if (!matches) {
    const item = document.createElement('li');
    item.className = 'empty-search';
    item.textContent = 'Nenhum fundo encontrado.';
    gallery.append(item);
  }
  markSelection();
}

function appendGalleryEntry(background) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  const icon = document.createElement('span');
  const label = document.createElement('span');
  button.type = 'button';
  button.className = 'entry';
  button.dataset.id = background.id;
  if (background.agentPath) button.title = background.agentPath.split('/').at(-1);
  icon.className = 'entry-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = '✧';
  label.className = 'entry-name';
  label.textContent = background.name;
  button.append(icon, label);
  button.addEventListener('click', () => select(background));
  item.append(button);
  gallery.append(item);
}

function markSelection() {
  for (const button of gallery.querySelectorAll('button')) {
    button.setAttribute('aria-current', String(button.dataset.id === selected.id));
  }
  find('new-draft').setAttribute('aria-pressed', String(selected === custom));
}

function setStatus(message) {
  find('status').textContent = message;
}

function setDraft(value) {
  if (code.value !== value) code.value = value;
  drafts.set(selected.id, value);
  const saved = storeValue(draftKey(selected), value);
  renderEditor(saved ? 'Rascunho salvo no navegador' : 'Rascunho apenas nesta sessão');
}

function renderEditor(message = 'Rascunho salvo no navegador') {
  const hasCode = Boolean(code.value.trim());
  const lines = code.value ? code.value.split(/\r?\n/).length : 0;
  find('line-count').textContent = `${lines} ${lines === 1 ? 'linha' : 'linhas'}`;
  find('draft-status').textContent = hasCode ? message : 'Nenhum rascunho';
  find('preview-draft').disabled = !hasCode;
  find('download').disabled = !hasCode;
  find('load-original').hidden = !selected.path;
}

function setFrame(slot, title, documentSource, attribute, emptyText) {
  const existing = slot.firstElementChild;
  if (existing?.dataset.source === documentSource && existing.title === title) return;
  if (!documentSource) {
    const message = document.createElement('p');
    message.className = 'empty-preview';
    message.textContent = emptyText;
    slot.replaceChildren(message);
    return;
  }
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  frame.dataset.source = documentSource;
  frame.setAttribute(attribute, documentSource);
  slot.replaceChildren(frame);
}

function renderViewer() {
  originalSlot.hidden = mode === 'version';
  versionSlot.hidden = mode === 'original';
  stage.dataset.mode = mode;
  if (originalSlot.hidden) originalSlot.replaceChildren();
  else setFrame(originalSlot, `Original — ${selected.name}`, selected.path, 'src', '');
  if (versionSlot.hidden) versionSlot.replaceChildren();
  else setFrame(versionSlot, `Nova versão — ${selected.name}`, previewVersion, 'srcdoc', 'Cole ou importe um HTML para visualizar.');
  for (const button of modeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    button.hidden = !selected.path && button.dataset.mode !== 'version';
    button.disabled = button.dataset.mode === 'compare' && !previewVersion;
  }
}

async function select(background) {
  selected = background;
  const ticket = ++selectionNumber;
  markSelection();
  storeValue('fundos:selecionado', selected.id);
  find('background-name').textContent = selected.name;
  find('context').textContent = background.agentPath ? 'FUNDO DOS AGENTES' : background === custom ? 'ÁREA DE TESTE' : 'FUNDO DA GALERIA';
  const draft = drafts.get(background.id) ?? readStored(draftKey(background));
  code.value = draft ?? '';
  previewVersion = unwrapHtml(code.value);
  mode = background.agentPath && background.path && previewVersion ? 'compare' : background.path ? 'original' : 'version';
  renderEditor(drafts.has(selected.id) && readStored(draftKey(selected)) !== code.value ? 'Rascunho apenas nesta sessão' : undefined);
  renderViewer();
  setStatus('');
  if (!background.agentPath || draft != null) return;

  try {
    const html = await readFile(background.agentPath);
    if (ticket !== selectionNumber || drafts.has(background.id)) return;
    code.value = html;
    previewVersion = unwrapHtml(html);
    mode = background.path && previewVersion ? 'compare' : 'version';
    renderEditor('HTML da pasta dos agentes');
    renderViewer();
  } catch (error) {
    if (ticket === selectionNumber) setStatus(error.message);
  }
}

function showDraft() {
  const html = unwrapHtml(code.value);
  if (!html) return;
  if (code.value !== html) setDraft(html);
  previewVersion = html;
  mode = selected.path ? 'compare' : 'version';
  renderViewer();
  setStatus(selected.path ? 'Nova versão carregada ao lado do original.' : 'Nova versão carregada.');
}

async function loadOriginal() {
  const ticket = selectionNumber;
  const currentCode = code.value;
  if (currentCode.trim() && !window.confirm('Substituir o rascunho atual pelo HTML original?')) return;
  try {
    const html = await inlineSharedAssets(await readFile(selected.path));
    if (ticket !== selectionNumber || code.value !== currentCode) return;
    setDraft(html);
    code.focus();
    setStatus('HTML original carregado no editor.');
  } catch (error) {
    if (ticket === selectionNumber) setStatus(error.message);
  }
}

async function downloadDraft() {
  const name = selected.agentPath?.split('/').at(-1).slice(0, -5) ?? selected.id;
  const separator = selected.path && !selected.agentPath ? '--' : '-';
  try {
    const html = await inlineSharedAssets(unwrapHtml(code.value));
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name}${separator}nova-versao.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Download do HTML iniciado.');
  } catch (error) {
    setStatus(error.message);
  }
}

function openPrompt() {
  promptSource.options[0].disabled = !selected.path;
  promptSource.options[1].disabled = !code.value.trim();
  promptSource.value = !selected.path || (mode !== 'original' && code.value.trim()) ? 'version' : 'original';
  promptStatus.textContent = '';
  find('clipboard-fallback').hidden = true;
  promptDialog.showModal();
  promptRequest.focus();
}

async function copyPrompt() {
  const request = promptRequest.value.trim();
  if (!request) {
    promptStatus.textContent = 'Escreva o que você quer mudar.';
    promptRequest.focus();
    return;
  }
  const copyButton = find('copy-prompt');
  copyButton.disabled = true;
  promptStatus.textContent = '';
  find('clipboard-fallback').hidden = true;
  try {
    const source = promptSource.value === 'original' ? await readFile(selected.path) : unwrapHtml(code.value);
    if (!source) throw new Error('Cole ou importe um HTML no editor primeiro.');
    const html = await inlineSharedAssets(source);
    const fence = '`'.repeat(Math.max(2, ...Array.from(html.matchAll(/`{3,}/g), ([run]) => run.length)) + 1);
    const message = [
      `Quero editar ou refazer o fundo “${selected.name}”.`,
      request,
      'Entregue um único arquivo HTML completo e autoexecutável, com CSS e JavaScript incorporados. O fundo deve abrir diretamente no navegador, preencher a área disponível dentro de um iframe e funcionar sem CDN. Retorne o HTML completo para que eu possa colar e comparar com o original.',
      `${fence}html\n${html}\n${fence}`,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(message);
      promptStatus.textContent = 'Prompt e HTML copiados.';
    } catch {
      const manualCopy = find('manual-copy');
      find('clipboard-fallback').hidden = false;
      manualCopy.value = message;
      manualCopy.focus();
      manualCopy.select();
      promptStatus.textContent = 'Pressione Ctrl+C para copiar o texto selecionado.';
    }
  } catch (error) {
    promptStatus.textContent = error.message;
  } finally {
    copyButton.disabled = false;
  }
}

search.addEventListener('input', renderGallery);
find('new-draft').addEventListener('click', () => {
  select(custom);
  code.focus();
});
code.addEventListener('input', () => setDraft(code.value));
code.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') showDraft();
});
for (const button of modeButtons) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    renderViewer();
    setStatus('');
  });
}
find('phone').addEventListener('click', (event) => {
  event.currentTarget.setAttribute('aria-pressed', String(stage.classList.toggle('phone')));
});
find('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await viewer.requestFullscreen();
  } catch {
    setStatus('O navegador não conseguiu abrir a tela cheia.');
  }
});
document.addEventListener('fullscreenchange', () => {
  find('fullscreen').querySelector('span').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
});
find('preview-draft').addEventListener('click', showDraft);
find('load-original').addEventListener('click', loadOriginal);
find('download').addEventListener('click', downloadDraft);
find('import').addEventListener('click', () => find('import-file').click());
find('import-file').addEventListener('change', async (event) => {
  const input = event.currentTarget;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  const ticket = selectionNumber;
  try {
    const html = await file.text();
    if (ticket !== selectionNumber) return;
    if (!html.trim()) {
      setStatus('O arquivo selecionado está vazio.');
      return;
    }
    setDraft(html);
    showDraft();
  } catch {
    if (ticket === selectionNumber) setStatus('Não foi possível ler o arquivo.');
  }
});
find('open-prompt').addEventListener('click', openPrompt);
find('copy-prompt').addEventListener('click', copyPrompt);
promptRequest.addEventListener('input', () => storeValue('fundos:prompt', promptRequest.value));
find('prompt-template').addEventListener('change', (event) => {
  const example = templates[event.currentTarget.value];
  if (example) {
    promptRequest.value = [promptRequest.value.trim(), example].filter(Boolean).join('\n\n');
    storeValue('fundos:prompt', promptRequest.value);
    promptRequest.focus();
  }
  event.currentTarget.value = '';
});

async function initializeGallery() {
  const lastSelected = readStored('fundos:selecionado');
  renderGallery();
  try {
    const response = await fetch('/api/fundos-agentes');
    if (!response.ok) throw new Error('Lista indisponível');
    const files = await response.json();
    agentBackgrounds = files.map((file) => {
      const slug = file.slice(0, -5);
      const [base, version] = slug.split('--');
      const original = version && backgrounds.find(({ id }) => id === base);
      return {
        id: `agente:${slug}`,
        name: original ? `${original.name} · ${version.replaceAll('-', ' ')}` : slug.replaceAll('-', ' '),
        path: original?.path,
        agentPath: `/fundos-agentes/${file}`,
      };
    });
    renderGallery();
  } catch {
    const status = find('agent-status');
    status.textContent = 'Não foi possível carregar os fundos dos agentes.';
    status.hidden = false;
  }
  if (selectionNumber === 0) {
    select([...backgrounds, ...agentBackgrounds, custom].find(({ id }) => id === lastSelected) ?? backgrounds[0]);
  }
}

promptRequest.value = readStored('fundos:prompt') ?? '';
initializeGallery();
