/* ═══════════════════════════════════════════════════════
   DevAtlas — app.js
   ═══════════════════════════════════════════════════════ */

// ── STORAGE ──────────────────────────────────────────────
const STORAGE_KEY = 'devatlas_topics';
const THEME_KEY   = 'devatlas_theme';

function loadTopics() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveTopics(topics) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
}

// ── STATE ─────────────────────────────────────────────────
let state = {
  topics:          loadTopics(),
  activeTopicId:   null,
  view:            'home',   // home | topic | editor | share
  editingTopicId:  null,
  searchQuery:     '',
};

// Seed with demo data on first load
if (state.topics.length === 0) seedDemo();

// ── CATEGORY HELPERS ──────────────────────────────────────
const CAT_CLASS = {
  'AI & ML':         'cat-ai',
  'System Design':   'cat-sys',
  'Data Engineering':'cat-data',
  'Frontend':        'cat-fe',
  'Backend':         'cat-be',
  'DevOps':          'cat-devops',
  'Security':        'cat-sec',
  'Databases':       'cat-db',
  'Algorithms':      'cat-algo',
  'Other':           'cat-other',
};

const CAT_EMOJI = {
  'AI & ML':'AI', 'System Design':'SD', 'Data Engineering':'DE',
  'Frontend':'FE', 'Backend':'BE', 'DevOps':'DO',
  'Security':'SC', 'Databases':'DB', 'Algorithms':'AL', 'Other':'OT',
};

function catClass(cat) { return CAT_CLASS[cat] || 'cat-other'; }
function catAbbr(cat)  { return CAT_EMOJI[cat] || cat.slice(0,2).toUpperCase(); }

function levelLabel(pct) {
  pct = Number(pct);
  if (pct >= 100) return 'Mastered';
  if (pct >= 90)  return 'Expert';
  if (pct >= 70)  return 'Advanced';
  if (pct >= 50)  return 'Intermediate';
  if (pct >= 30)  return 'Beginner';
  return 'Just started';
}

// ── SEED DEMO DATA ────────────────────────────────────────
function seedDemo() {
  state.topics = [
    {
      id: uid(),
      name: 'Retrieval-Augmented Generation (RAG)',
      category: 'AI & ML',
      level: 70,
      description: 'Combining LLMs with external retrieval systems for grounded, up-to-date responses.',
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
      sections: [
        {
          id: uid(), title: 'What is RAG?', type: 'Concept',
          content: 'RAG stands for Retrieval-Augmented Generation. It is an architecture that enhances LLM outputs by first retrieving relevant documents from a knowledge base and then feeding them as context into the generation step.\n\nKey components:\n• Document Store — stores chunked, embedded documents\n• Retriever — semantic search using vector similarity\n• Generator — LLM that uses retrieved context to answer',
        },
        {
          id: uid(), title: 'The RAG Pipeline', type: 'How-It-Works',
          content: '1. User query → embed with the same model used for documents\n2. Vector similarity search (cosine / dot product) in vector DB\n3. Top-k chunks are retrieved and ranked\n4. Prompt is constructed: system + retrieved context + user query\n5. LLM generates a grounded response\n\nCommon vector databases: Pinecone, Weaviate, Chroma, pgvector',
        },
        {
          id: uid(), title: 'Code: Simple RAG with LangChain', type: 'Code',
          content: `from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import Chroma
from langchain.chains import RetrievalQA
from langchain.llms import OpenAI

embeddings = OpenAIEmbeddings()
vectordb = Chroma(persist_directory="./db", embedding_function=embeddings)

qa = RetrievalQA.from_chain_type(
    llm=OpenAI(),
    retriever=vectordb.as_retriever(search_kwargs={"k": 4})
)
answer = qa.run("What is the refund policy?")`,
        },
        {
          id: uid(), title: 'Key Gotchas', type: 'Notes',
          content: '• Chunk size matters — too small loses context, too large adds noise\n• Always re-rank retrieved chunks before injecting into prompt\n• Hybrid search (dense + sparse) beats pure vector search in practice\n• Evaluate with RAGAS: faithfulness, answer relevancy, context precision',
        },
      ],
      resources: [
        { id: uid(), label: 'RAGAS Evaluation Framework', url: 'https://github.com/explodinggradients/ragas' },
        { id: uid(), label: 'LangChain RAG Tutorial', url: 'https://python.langchain.com/docs/tutorials/rag/' },
      ],
    },
    {
      id: uid(),
      name: 'System Design: URL Shortener',
      category: 'System Design',
      level: 50,
      description: 'Designing a scalable URL shortening service like bit.ly from scratch.',
      updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      sections: [
        {
          id: uid(), title: 'Requirements', type: 'Concept',
          content: 'Functional:\n• Shorten a long URL to a 6-8 char alias\n• Redirect short → original URL\n• Custom aliases (optional)\n• Link expiry (optional)\n\nNon-Functional:\n• 100M URLs/day writes, 10:1 read:write ratio\n• Redirect latency < 20ms (P99)\n• High availability (99.99%)',
        },
        {
          id: uid(), title: 'Hash Strategy', type: 'How-It-Works',
          content: 'Options:\n1. MD5 / SHA256 of long URL → take first 7 chars (collision risk)\n2. Base62 encode auto-increment ID from DB → guaranteed uniqueness\n3. Pre-generated token pool — batch generate short codes, pop from pool\n\nBase62 = [a-z A-Z 0-9] = 62 chars → 62^7 ≈ 3.5 trillion unique URLs',
        },
      ],
      resources: [
        { id: uid(), label: 'Grokking System Design', url: 'https://www.designgurus.io/course/grokking-the-system-design-interview' },
      ],
    },
    {
      id: uid(),
      name: 'React Performance Patterns',
      category: 'Frontend',
      level: 90,
      description: 'Patterns and techniques for building highly performant React applications.',
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      sections: [
        {
          id: uid(), title: 'Memoization Cheatsheet', type: 'Notes',
          content: 'React.memo   — wrap a component to skip re-render if props unchanged\nuseMemo      — memoize expensive computed values\nuseCallback  — memoize callback functions passed as props\n\nWhen NOT to memoize:\n• Components that always re-render with new props anyway\n• Cheap calculations — memo overhead > computation cost\n• When profiling shows no actual perf issue',
        },
        {
          id: uid(), title: 'Virtualization', type: 'Concept',
          content: 'For large lists (1000+ items), only render visible rows.\n\nLibraries: react-window (lightweight), react-virtual (TanStack)\n\nKey idea: maintain a window of visible DOM nodes, swap data as user scrolls. This keeps DOM size constant regardless of list length.',
        },
      ],
      resources: [
        { id: uid(), label: 'React Docs: Rendering Behaviour', url: 'https://react.dev/learn/render-and-commit' },
        { id: uid(), label: 'TanStack Virtual', url: 'https://tanstack.com/virtual/latest' },
      ],
    },
  ];
  saveTopics(state.topics);
}

// ── UTILITIES ─────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function fmt(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function showToast(msg, duration = 2800) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), duration);
}

// ── RENDER ────────────────────────────────────────────────
function renderAll() {
  renderSidebar();
  renderActiveView();
}

function renderSidebar() {
  const nav  = document.getElementById('topicNav');
  const q    = state.searchQuery.toLowerCase();
  const list = q
    ? state.topics.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q))
    : state.topics;

  const sortedList = [...list].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  if (sortedList.length === 0) {
    nav.innerHTML = `<div class="nav-label">TOPICS</div>
      <div style="padding:16px;font-size:12px;color:var(--sidebar-text2);text-align:center">
        ${q ? 'No matches' : 'No topics yet'}
      </div>`;
    return;
  }

  nav.innerHTML = `<div class="nav-label">TOPICS</div>` +
    sortedList.map(t => `
      <div class="nav-item ${state.activeTopicId === t.id ? 'active' : ''}"
           data-id="${t.id}">
        <div class="nav-item-icon ${catClass(t.category)}">${catAbbr(t.category)}</div>
        <div class="nav-item-content">
          <div class="nav-item-name">${t.name}</div>
          <div class="nav-item-cat">${t.category}</div>
        </div>
        <span class="progress-dot">${t.level}%</span>
      </div>
    `).join('');

  nav.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => openTopic(el.dataset.id));
  });
}

function renderActiveView() {
  ['homeView','topicView','editorView','shareView'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(state.view + 'View').classList.remove('hidden');

  if (state.view === 'home')   renderHome();
  if (state.view === 'topic')  renderTopicView();
  if (state.view === 'editor') renderEditor();
  if (state.view === 'share')  renderShare();

  // Breadcrumb
  const crumbs = { home: 'Home', topic: 'Topic', editor: 'Editor', share: 'Share' };
  document.getElementById('breadcrumb').textContent =
    state.view === 'topic' && state.activeTopicId
      ? state.topics.find(t => t.id === state.activeTopicId)?.name || 'Topic'
      : crumbs[state.view];
}

// ── HOME VIEW ─────────────────────────────────────────────
function renderHome() {
  // Stats
  const topics   = state.topics;
  const avgLevel = topics.length
    ? Math.round(topics.reduce((s, t) => s + Number(t.level), 0) / topics.length)
    : 0;
  const mastered = topics.filter(t => t.level >= 90).length;

  document.getElementById('statsRow').innerHTML = `
    <div class="stat-card">
      <div class="stat-number">${topics.length}</div>
      <div class="stat-label">Topics</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">${avgLevel}%</div>
      <div class="stat-label">Avg Mastery</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">${mastered}</div>
      <div class="stat-label">Mastered</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">${topics.reduce((s,t) => s + (t.sections?.length||0), 0)}</div>
      <div class="stat-label">Sections</div>
    </div>
  `;

  // Recent grid
  const sorted = [...topics].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 6);
  const grid = document.getElementById('recentGrid');
  if (sorted.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="empty-state-icon">📘</div>
      <p>No topics yet.<br/>Click <strong>＋ Start a new topic</strong> to begin.</p>
    </div>`;
    return;
  }
  grid.innerHTML = sorted.map((t, i) => `
    <div class="topic-card" data-id="${t.id}" style="animation-delay:${i * 60}ms">
      <div class="card-top">
        <div class="card-icon ${catClass(t.category)}">${catAbbr(t.category)}</div>
        <span class="card-level">${levelLabel(t.level)}</span>
      </div>
      <div class="card-name">${t.name}</div>
      <div class="card-desc">${t.description || 'No description'}</div>
      <div class="card-progress"><div class="card-progress-fill" style="width:${t.level}%"></div></div>
      <div class="card-footer">
        <span class="card-cat">${t.category}</span>
        <span class="card-date">${fmt(t.updatedAt)}</span>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.topic-card').forEach(el => {
    el.addEventListener('click', () => openTopic(el.dataset.id));
  });
}

// ── TOPIC VIEW ────────────────────────────────────────────
function renderTopicView() {
  const t = state.topics.find(x => x.id === state.activeTopicId);
  if (!t) { switchView('home'); return; }

  document.getElementById('tvTag').textContent    = t.category;
  document.getElementById('tvDate').textContent   = 'Updated ' + fmt(t.updatedAt);
  document.getElementById('tvTitle').textContent  = t.name;
  document.getElementById('tvDesc').textContent   = t.description || '';
  document.getElementById('tvProgress').style.width = t.level + '%';
  document.getElementById('tvProgressLabel').textContent = `${t.level}% — ${levelLabel(t.level)}`;

  // Sections
  const container = document.getElementById('tvSections');
  if (!t.sections || t.sections.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">📝</div>
      <p>No sections yet. Edit this topic to add content.</p>
    </div>`;
  } else {
    container.innerHTML = t.sections.map((s, i) => `
      <div class="section-block ${i === 0 ? 'open' : ''}" data-sid="${s.id}">
        <div class="section-block-header">
          <div class="section-block-title">
            ${s.title}
            <span class="section-type-badge">${s.type}</span>
          </div>
          <span class="section-chevron">▾</span>
        </div>
        <div class="section-block-body">
          <div class="section-content">${renderContent(s.content, s.type)}</div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.section-block-header').forEach(h => {
      h.addEventListener('click', () => h.closest('.section-block').classList.toggle('open'));
    });
  }

  // Resources
  if (t.resources && t.resources.length > 0) {
    container.insertAdjacentHTML('beforeend', `
      <div class="section-block open">
        <div class="section-block-header">
          <div class="section-block-title">Resources &amp; Links <span class="section-type-badge">Links</span></div>
          <span class="section-chevron">▾</span>
        </div>
        <div class="section-block-body">
          <div class="resources-list">
            ${t.resources.map(r => `
              <a class="resource-item" href="${r.url}" target="_blank" rel="noopener">
                <span class="resource-icon">🔗</span>
                <span class="resource-label">${r.label}</span>
                <span class="resource-url">${r.url}</span>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `);
    container.querySelectorAll('.section-block-header').forEach(h => {
      h.addEventListener('click', () => h.closest('.section-block').classList.toggle('open'));
    });
  }
}

function renderContent(text, type) {
  if (!text) return '';
  if (type === 'Code') {
    return `<pre>${escapeHtml(text)}</pre>`;
  }
  // Light markdown: **bold**, `code`, bullet points
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── EDITOR ────────────────────────────────────────────────
function renderEditor() {
  const isNew = !state.editingTopicId;
  document.getElementById('editorTitle').textContent = isNew ? 'New Topic' : 'Edit Topic';

  const t = isNew ? null : state.topics.find(x => x.id === state.editingTopicId);

  document.getElementById('efName').value     = t?.name        || '';
  document.getElementById('efDesc').value     = t?.description || '';
  document.getElementById('efCategory').value = t?.category    || 'AI & ML';
  document.getElementById('efLevel').value    = t?.level       || '30';

  renderSectionEditors(t?.sections || []);
  renderResourceEditors(t?.resources || []);
}

function renderSectionEditors(sections) {
  const list = document.getElementById('sectionsList');
  list.innerHTML = '';
  sections.forEach((s, i) => appendSectionEditor(s, i));
}

function appendSectionEditor(s = {}, idx) {
  const list = document.getElementById('sectionsList');
  const div  = document.createElement('div');
  div.className = 'section-edit-block';
  div.dataset.seid = s.id || uid();

  div.innerHTML = `
    <div class="section-edit-top">
      <div class="form-row">
        <label>Section Title</label>
        <input type="text" class="se-title" placeholder="e.g. Key Concepts" value="${s.title || ''}" />
      </div>
      <div class="form-row">
        <label>Type</label>
        <select class="se-type">
          ${['Concept','How-It-Works','Code','Notes','Example','Reference'].map(opt =>
            `<option ${(s.type||'Concept')===opt?'selected':''}>${opt}</option>`
          ).join('')}
        </select>
      </div>
      <button class="remove-btn" title="Remove section">✕</button>
    </div>
    <div class="form-row">
      <label>Content</label>
      <textarea class="se-content" rows="5" placeholder="Write your notes here. For code blocks use the Code type.">${s.content || ''}</textarea>
    </div>
  `;

  div.querySelector('.remove-btn').addEventListener('click', () => div.remove());
  list.appendChild(div);
}

function renderResourceEditors(resources) {
  const list = document.getElementById('resourcesList');
  list.innerHTML = '';
  resources.forEach(r => appendResourceEditor(r));
}

function appendResourceEditor(r = {}) {
  const list = document.getElementById('resourcesList');
  const div  = document.createElement('div');
  div.className = 'resource-edit-block';
  div.dataset.reid = r.id || uid();

  div.innerHTML = `
    <div class="form-row">
      <label>Label</label>
      <input type="text" class="re-label" placeholder="e.g. Official Docs" value="${r.label || ''}" />
    </div>
    <div class="form-row">
      <label>URL</label>
      <input type="url" class="re-url" placeholder="https://…" value="${r.url || ''}" />
    </div>
    <button class="remove-btn" title="Remove">✕</button>
  `;

  div.querySelector('.remove-btn').addEventListener('click', () => div.remove());
  list.appendChild(div);
}

function collectEditorData() {
  const name     = document.getElementById('efName').value.trim();
  const category = document.getElementById('efCategory').value;
  const level    = parseInt(document.getElementById('efLevel').value);
  const desc     = document.getElementById('efDesc').value.trim();

  const sections = [...document.querySelectorAll('#sectionsList .section-edit-block')].map(el => ({
    id:      el.dataset.seid,
    title:   el.querySelector('.se-title').value.trim(),
    type:    el.querySelector('.se-type').value,
    content: el.querySelector('.se-content').value.trim(),
  })).filter(s => s.title);

  const resources = [...document.querySelectorAll('#resourcesList .resource-edit-block')].map(el => ({
    id:    el.dataset.reid,
    label: el.querySelector('.re-label').value.trim(),
    url:   el.querySelector('.re-url').value.trim(),
  })).filter(r => r.label && r.url);

  return { name, category, level, desc, sections, resources };
}

// ── SHARE VIEW ────────────────────────────────────────────
function renderShare() {
  const t = state.topics.find(x => x.id === state.activeTopicId);
  if (!t) return;
  // Encode topic as base64 in URL hash (no server needed)
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ id: t.id, name: t.name }))));
  const url = `${location.origin}${location.pathname}#share=${payload}`;
  document.getElementById('shareUrl').value = url;
}

function topicToMarkdown(t) {
  let md = `# ${t.name}\n\n`;
  md += `**Category:** ${t.category}  \n`;
  md += `**Mastery:** ${t.level}% — ${levelLabel(t.level)}  \n`;
  md += `**Updated:** ${fmt(t.updatedAt)}\n\n`;
  if (t.description) md += `> ${t.description}\n\n`;
  md += `---\n\n`;

  (t.sections || []).forEach(s => {
    md += `## ${s.title}\n*Type: ${s.type}*\n\n`;
    if (s.type === 'Code') {
      md += `\`\`\`\n${s.content}\n\`\`\`\n\n`;
    } else {
      md += `${s.content}\n\n`;
    }
  });

  if (t.resources?.length) {
    md += `## Resources\n`;
    t.resources.forEach(r => { md += `- [${r.label}](${r.url})\n`; });
  }
  return md;
}

// ── NAVIGATION ────────────────────────────────────────────
function switchView(view) {
  state.view = view;
  renderActiveView();
}

function openTopic(id) {
  state.activeTopicId = id;
  state.editingTopicId = null;
  switchView('topic');
  renderSidebar();
}

function openEditor(id = null) {
  state.editingTopicId = id;
  if (id) state.activeTopicId = id;
  switchView('editor');
}

// ── EVENT BINDINGS ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Theme
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;

  document.getElementById('themeToggle').addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    document.documentElement.dataset.theme = isDark ? '' : 'dark';
    localStorage.setItem(THEME_KEY, isDark ? '' : 'dark');
  });

  // Sidebar toggle
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
  });

  // Search
  document.getElementById('searchInput').addEventListener('input', e => {
    state.searchQuery = e.target.value;
    renderSidebar();
  });

  // New topic (sidebar footer)
  document.getElementById('newTopicBtn').addEventListener('click', () => openEditor(null));

  // Export all
  document.getElementById('exportBtn').addEventListener('click', () => {
    const md = state.topics.map(topicToMarkdown).join('\n\n---\n\n');
    downloadFile('devatlas-export.md', md, 'text/markdown');
    showToast('📥 Full atlas exported as Markdown!');
  });

  // Hero CTAs
  document.getElementById('heroNewTopic').addEventListener('click', () => openEditor(null));
  document.getElementById('heroBrowse').addEventListener('click', () => {
    if (state.topics.length) openTopic(state.topics[0].id);
    else showToast('No topics yet — create one first!');
  });

  // View toggle (read/edit)
  document.getElementById('viewToggle').addEventListener('click', () => {
    if (state.view === 'topic') {
      openEditor(state.activeTopicId);
    } else if (state.view === 'editor') {
      if (state.editingTopicId) {
        openTopic(state.editingTopicId);
      } else {
        switchView('home');
      }
    }
  });

  // Topic view actions
  document.getElementById('editTopicBtn').addEventListener('click', () => openEditor(state.activeTopicId));
  document.getElementById('shareTopicBtn').addEventListener('click', () => switchView('share'));
  document.getElementById('deleteTopicBtn').addEventListener('click', () => {
    const t = state.topics.find(x => x.id === state.activeTopicId);
    if (!t) return;
    showModal(`
      <h3 style="font-family:'Playfair Display',serif;font-size:20px;margin-bottom:12px;">Delete "${t.name}"?</h3>
      <p style="color:var(--text2);font-size:14px;margin-bottom:24px;">This action cannot be undone.</p>
      <div style="display:flex;gap:10px;">
        <button class="btn-danger" id="confirmDelete">Delete</button>
        <button class="btn-ghost" id="cancelDelete">Cancel</button>
      </div>
    `);
    document.getElementById('confirmDelete').addEventListener('click', () => {
      state.topics = state.topics.filter(x => x.id !== state.activeTopicId);
      saveTopics(state.topics);
      state.activeTopicId = null;
      closeModal();
      switchView('home');
      renderSidebar();
      showToast('Topic deleted');
    });
    document.getElementById('cancelDelete').addEventListener('click', closeModal);
  });

  // Editor: add section / resource
  document.getElementById('addSectionBtn').addEventListener('click', () => appendSectionEditor());
  document.getElementById('addResourceBtn').addEventListener('click', () => appendResourceEditor());

  // Save topic
  document.getElementById('saveTopicBtn').addEventListener('click', () => {
    const { name, category, level, desc, sections, resources } = collectEditorData();
    if (!name) { showToast('⚠ Please enter a topic name'); return; }

    if (state.editingTopicId) {
      const idx = state.topics.findIndex(x => x.id === state.editingTopicId);
      if (idx > -1) {
        state.topics[idx] = {
          ...state.topics[idx],
          name, category, level, description: desc,
          sections, resources,
          updatedAt: new Date().toISOString(),
        };
        state.activeTopicId = state.editingTopicId;
      }
    } else {
      const newTopic = {
        id: uid(), name, category, level, description: desc,
        sections, resources,
        updatedAt: new Date().toISOString(),
      };
      state.topics.unshift(newTopic);
      state.activeTopicId = newTopic.id;
    }

    saveTopics(state.topics);
    showToast('✓ Topic saved!');
    openTopic(state.activeTopicId);
    renderSidebar();
  });

  document.getElementById('cancelEditBtn').addEventListener('click', () => {
    if (state.editingTopicId) openTopic(state.editingTopicId);
    else switchView('home');
  });

  // Share view actions
  document.getElementById('copyUrlBtn').addEventListener('click', () => {
    const url = document.getElementById('shareUrl').value;
    navigator.clipboard.writeText(url).then(() => showToast('🔗 Link copied!'));
  });

  document.getElementById('downloadMdBtn').addEventListener('click', () => {
    const t = state.topics.find(x => x.id === state.activeTopicId);
    if (!t) return;
    downloadFile(`${t.name.replace(/\s+/g, '-').toLowerCase()}.md`, topicToMarkdown(t), 'text/markdown');
    showToast('📥 Markdown downloaded!');
  });

  document.getElementById('backFromShare').addEventListener('click', () => {
    if (state.activeTopicId) openTopic(state.activeTopicId);
    else switchView('home');
  });

  // Modal close
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  // Initial render
  renderAll();
});

// ── MODAL ─────────────────────────────────────────────────
function showModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

// ── DOWNLOAD ──────────────────────────────────────────────
function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
