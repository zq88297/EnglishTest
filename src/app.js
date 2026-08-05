import {
  ARTICLES,
  LESSONS,
  VOCABULARY_BOOKS,
  WORDS,
  getArticlesForBook,
  getLesson,
  getLessonsForBook,
  getScenario,
  getScenariosForBook,
  getVocabularyBook,
  getWord,
  getWordsForBook,
} from './data.js'
import {
  STORAGE_KEY,
  appendLearningBatch,
  completeLesson,
  defaultState,
  getDailyPlan,
  getRecommendedArticle,
  getScenarioFocus,
  getStats,
  isCorrectWord,
  loadState,
  localDateKey,
  markActivity,
  saveState,
  setScenarioFocus,
  setVocabularyBook,
  sentenceTokens,
} from './learning.js'
import { PHONEMES, PHONEME_GROUPS, buildPhonemeWords } from './phonemes.js'

const root = document.querySelector('#root')
let state = loadState()
let session = null
let selectedWordId = null
let quizDraft = {}
let wordRenderLimit = 60

const phonemeWords = buildPhonemeWords(WORDS)

const navItems = [
  ['today', '今日'],
  ['words', '词库'],
  ['phonetics', '音标'],
  ['reading', '阅读'],
  ['progress', '进度'],
  ['settings', '设置'],
]

const vocabularyBooks = Object.values(VOCABULARY_BOOKS)

const articleWordIds = new Map(WORDS.map((word) => [word.headword.toLowerCase(), word.id]))

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

const fitWordClass = (value = '') => {
  const length = String(value).length
  if (length >= 13) return 'fit-ultra-long'
  if (length >= 11) return 'fit-extra-long'
  if (length >= 9) return 'fit-long'
  return ''
}

const route = () => location.hash.replace(/^#\/?/, '').split('?')[0] || 'today'
const persist = () => saveState(state)
const activeBook = () => getVocabularyBook(state.settings.book)
const activeScenarioId = () => getScenarioFocus(state)
const activeScenario = () => getScenario(activeScenarioId())
const bookScenarios = () => getScenariosForBook(state.settings.book)

function renderScenarioSelect(label = '重点场景') {
  const focusId = activeScenarioId()
  return `<label class="scenario-picker"><span>${label}</span><select id="scenario-focus" aria-label="${label}">
    <option value="all" ${focusId === 'all' ? 'selected' : ''}>全部场景</option>
    ${bookScenarios().map((scenario) => `<option value="${scenario.id}" ${focusId === scenario.id ? 'selected' : ''}>${scenario.name}</option>`).join('')}
  </select></label>`
}

function updateVocabularyBook(bookId) {
  const changed = setVocabularyBook(state, bookId)
  if (changed) {
    wordRenderLimit = 60
  }
  return changed
}

function applyTheme() {
  document.documentElement.style.colorScheme = 'light'
}

function navigate(path) {
  location.hash = `#/${path}`
}

function speak(text) {
  if (!state.settings.speech || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.88
  window.speechSynthesis.speak(utterance)
}

function focusWordInput(select = false) {
  const input = document.querySelector('#word-answer')
  if (!input) return
  input.focus({ preventScroll: true })
  if (select) input.select()
}

function restoreWordInputFocus(select = false) {
  focusWordInput(select)
  requestAnimationFrame(() => focusWordInput(select))
  window.setTimeout(() => focusWordInput(select), 0)
}

function createInactiveWordSlot(index, acceptedWord = '') {
  if (acceptedWord) {
    const slot = document.createElement('div')
    slot.className = 'word-slot correct'
    const word = document.createElement('strong')
    word.className = fitWordClass(acceptedWord)
    word.textContent = acceptedWord
    slot.append(word, document.createElement('i'))
    return slot
  }

  const slot = document.createElement('button')
  const savedDraft = session.drafts[index] || ''
  slot.type = 'button'
  slot.className = `word-slot pending ${savedDraft ? 'has-draft' : ''}`.trim()
  slot.dataset.action = 'select-word'
  slot.dataset.index = String(index)
  slot.setAttribute('aria-label', `选择第 ${index + 1} 个单词槽`)
  if (savedDraft) {
    const word = document.createElement('strong')
    word.className = fitWordClass(savedDraft)
    word.textContent = savedDraft
    slot.append(word)
  }
  slot.append(document.createElement('i'))
  return slot
}

function moveWordInput(previousIndex, nextIndex, acceptedWord = '') {
  const input = document.querySelector('#word-answer')
  const currentSlot = input?.closest('.word-slot.active')
  const nextSlot = document.querySelector(`[data-action="select-word"][data-index="${nextIndex}"]`)
  if (!input || !currentSlot || !nextSlot) return false

  const nextActive = document.createElement('div')
  nextActive.className = 'word-slot active'
  nextActive.dataset.action = 'focus-word'
  const label = document.createElement('label')
  label.className = 'sr-only'
  label.htmlFor = 'word-answer'
  label.textContent = `第 ${nextIndex + 1} 个英文单词`
  const underline = document.createElement('i')
  nextActive.append(label, underline)
  nextSlot.replaceWith(nextActive)
  nextActive.insertBefore(input, underline)

  input.value = session.draft
  input.setAttribute('aria-invalid', 'false')
  currentSlot.replaceWith(createInactiveWordSlot(previousIndex, acceptedWord))

  const status = document.querySelector('.attempt-status')
  if (status) {
    status.classList.remove('error')
    status.textContent = '写完当前单词后按回车检查。'
  }
  const passed = document.querySelector('.answer-meta > span:last-child')
  const totalWords = sentenceTokens(getLesson(session.ids[session.index]).answerEn).length
  if (passed) passed.textContent = `${session.accepted.filter(Boolean).length} / ${totalWords} 已通过`
  focusWordInput()
  return true
}

function renderShell(content, currentRoute = route()) {
  const book = activeBook()
  return `
    <div class="app-shell">
      <a class="skip-link" href="#main-content">跳到主要内容</a>
      <header class="sidebar site-header">
        <div class="header-inner">
          <a class="brand" href="#/today" aria-label="WordTrail 首页">
            <span class="brand-mark" aria-hidden="true">W</span>
            <span><strong>WordTrail</strong><small>词径</small></span>
          </a>
          <nav class="side-nav" aria-label="主导航">
            ${navItems.map(([path, label], index) => `
              <a href="#/${path}" class="nav-link ${currentRoute === path ? 'active' : ''}">
                <span class="nav-index" aria-hidden="true">0${index + 1}</span>${label}
              </a>`).join('')}
          </nav>
          <div class="sidebar-note" aria-label="当前词书">
            <span>当前词书</span>
            <strong>${book.label}</strong>
            <small>${book.code} · 基础 ${book.dailyQuota} 词</small>
          </div>
        </div>
      </header>
      <main class="main-content" id="main-content">${content}</main>
      <nav class="bottom-nav" aria-label="移动端主导航">
        ${navItems.map(([path, label], index) => `
          <a href="#/${path}" class="${currentRoute === path ? 'active' : ''}">
            <span aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>${label}
          </a>`).join('')}
      </nav>
      ${selectedWordId ? renderWordDrawer(selectedWordId) : ''}
    </div>`
}

function renderOnboarding() {
  root.innerHTML = `
    <main class="onboarding">
      <section class="onboarding-copy">
        <header class="onboarding-brand-row">
          <a class="brand brand-large" href="#/today">
            <span class="brand-mark" aria-hidden="true">W</span>
            <span><strong>WordTrail</strong><small>词径</small></span>
          </a>
          <span class="setup-progress">初始设置&nbsp;&nbsp;01 / 01</span>
        </header>
        <div class="onboarding-intro">
          <p class="eyebrow">选择你的英语词书</p>
          <h1>从明确的考试<br>目标开始。</h1>
          <p class="lede">四级、六级、雅思，或程序员英语。重叠词只学一次，复习进度会持续保留。</p>
        </div>
        <div class="language-path" aria-hidden="true">
          <div><span>输入</span><strong>中文情境</strong></div>
          <i></i>
          <div><span>输出</span><strong>英文表达</strong></div>
          <i></i>
          <div><span>目标</span><strong>真正会用</strong></div>
        </div>
      </section>
      <form class="setup-panel" id="onboarding-form">
        <header class="setup-heading">
          <p class="step-label">词书路线</p>
          <h2>这次准备什么？</h2>
          <p>选择当前目标，之后可以随时切换，学过的词不会重复计算。</p>
        </header>
        <fieldset>
          <legend class="sr-only">英语词书</legend>
          ${vocabularyBooks.map((book, index) => {
            const actual = getWordsForBook(book.id).length
            const scale = book.referenceSize ? `${actual} / ${book.referenceSize} 词` : `${actual} 词 · 按场景扩展`
            return `<label class="choice-tile">
            <input type="radio" name="book" value="${book.id}" ${index === 0 ? 'checked' : ''}>
            <span>
              <b class="choice-index">0${index + 1}</b>
              <span class="choice-copy"><strong>${book.label}</strong><small>${book.code} · ${book.description}</small></span>
              <em>${scale}</em>
              <i aria-hidden="true">→</i>
            </span>
          </label>`}).join('')}
        </fieldset>
        <footer class="setup-action">
          <button class="primary-button" type="submit">进入今日学习&nbsp;&nbsp;→</button>
        </footer>
      </form>
    </main>`
}

function renderToday() {
  const book = activeBook()
  const plan = getDailyPlan(state)
  const lessonIds = [...plan.dueIds, ...plan.newIds]
  const completed = lessonIds.filter((id) => plan.completedIds.includes(id)).length
  const percent = lessonIds.length ? Math.round((completed / lessonIds.length) * 100) : 100
  const nextArticle = ARTICLES.find((article) => article.id === plan.articleId) || getRecommendedArticle(state)
  const stats = getStats(state, book.id)
  const focus = activeScenario()

  return renderShell(`
    <header class="page-header today-header">
      <div>
        <p class="eyebrow">${new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</p>
        <h1>今天，向前走一小段。</h1>
      </div>
    </header>

    ${state.storageError ? `<div class="notice danger"><strong>本地学习记录无法读取。</strong><span>你可以在设置中重置数据后继续。</span></div>` : ''}

    <section class="today-route">
      <div class="route-summary">
        <div class="route-kicker"><span>${book.label} · ${focus ? `重点：${focus.name}` : '全部场景'}</span><strong>${percent}%</strong></div>
        <div class="progress-track"><i style="width:${percent}%"></i></div>
        <h2>${completed === lessonIds.length && plan.readingDone ? '今天的路线已经完成' : '先写句子，再读一小篇'}</h2>
        <p>不提供提示。写错可以一直重试，只有你主动查看时才会出现答案。</p>
      </div>
      <div class="route-stats">
        <div><strong>${stats.streak}</strong><span>连续天数</span></div>
        <div><strong>${stats.mastered}</strong><span>掌握词汇</span></div>
        <button class="route-stat-action" data-action="start-review" ${stats.focus === 0 ? 'disabled' : ''} aria-label="复习 ${stats.focus} 个重点词"><strong>${stats.focus}</strong><span>重点复习</span></button>
      </div>
    </section>

    <section class="task-band">
      <div class="section-heading">
        <div><p class="eyebrow">第一站</p><h2>中译英句子</h2></div>
        <span>${completed} / ${lessonIds.length || 0}</span>
      </div>
      <div class="task-row">
        <div class="task-number">${String(Math.max(lessonIds.length - completed, 0)).padStart(2, '0')}</div>
        <div class="task-copy">
          <strong>${plan.dueIds.length} 个到期复习 · ${plan.newIds.length} 个新词</strong>
          <p>完整输入英文句子，目标词会在答案讲解中重点标注。</p>
        </div>
        <div class="task-actions">
          ${stats.focus ? '<button class="secondary-button" data-action="start-review">复习重点词</button>' : ''}
          <button class="primary-button" data-action="start-today">${completed ? '继续学习' : '开始学习'}</button>
        </div>
      </div>
    </section>

    <section class="task-band reading-task">
      <div class="section-heading">
        <div><p class="eyebrow">第二站</p><h2>今日阅读</h2></div>
        <span>${plan.readingDone ? '已完成' : `${nextArticle?.minutes || 0} 分钟`}</span>
      </div>
      ${nextArticle ? `<div class="article-feature">
        <div class="article-stamp"><span>${nextArticle.level}</span><strong>READ</strong></div>
        <div><h3>${nextArticle.title}</h3><p>${nextArticle.summary}</p></div>
        <button class="secondary-button" data-action="open-article" data-id="${nextArticle.id}">${plan.readingDone ? '再次阅读' : '开始阅读'}</button>
      </div>` : ''}
    </section>
  `, 'today')
}

function renderTrainer() {
  if (!session || !session.ids.length) {
    return renderShell(`<section class="empty-state"><p class="eyebrow">今日词汇</p><h1>没有待学习的句子</h1><p>回到今日路线查看其他任务。</p><a class="primary-button" href="#/today">返回今日</a></section>`, 'learn')
  }

  if (session.index >= session.ids.length) {
    return renderShell(`<section class="session-complete">
      <div class="completion-mark">DONE</div>
      <p class="eyebrow">本轮完成</p>
      <h1>你写完了 ${session.ids.length} 个句子。</h1>
      <p>答错没有关系。真正有效的复习，是下一次还能把它完整写出来。</p>
      <div class="session-result"><span>首次答对 <strong>${session.good}</strong></span><span>重试后答对 <strong>${session.hard}</strong></span><span>查看答案 <strong>${session.again}</strong></span></div>
      <div class="session-complete-actions">
        <button class="primary-button" data-action="start-today">继续学习</button>
        <a class="secondary-button" href="#/today">回到今日路线</a>
      </div>
    </section>`, 'learn')
  }

  const lesson = getLesson(session.ids[session.index])
  if (session.result) return renderBreakdown(lesson)
  const attempts = session.attempts
  const expectedWords = sentenceTokens(lesson.answerEn)
  const currentWordNumber = session.wordIndex + 1
  const passedWords = session.accepted.filter(Boolean).length

  return renderShell(`
    <section class="trainer-page">
      <header class="trainer-topbar">
        <a href="#/today" class="icon-command" aria-label="退出学习" title="退出学习">×</a>
        <div class="session-progress"><i style="width:${Math.round((session.index / session.ids.length) * 100)}%"></i></div>
        <span>${session.index + 1} / ${session.ids.length}</span>
      </header>
      <div class="trainer-grid">
        <div class="prompt-zone">
          <p class="eyebrow">根据中文写出英文</p>
          <h1>${escapeHtml(lesson.promptZh)}</h1>
        </div>
        <form class="answer-zone" id="word-form" autocomplete="off">
          <div class="word-slots" aria-label="英文句子，共 ${expectedWords.length} 个单词">
            ${expectedWords.map((_, wordIndex) => {
              if (session.accepted[wordIndex]) return `<div class="word-slot correct"><strong class="${fitWordClass(session.accepted[wordIndex])}">${escapeHtml(session.accepted[wordIndex])}</strong><i></i></div>`
              if (wordIndex === session.wordIndex) return `<div class="word-slot active ${session.wordError ? 'wrong' : ''}" data-action="focus-word">
                <label class="sr-only" for="word-answer">第 ${currentWordNumber} 个英文单词</label>
                <input id="word-answer" name="word" value="${escapeHtml(session.draft)}" spellcheck="false" autocorrect="off" autocapitalize="none" enterkeyhint="next" aria-invalid="${session.wordError ? 'true' : 'false'}" placeholder="输入单词" autofocus>
                <i></i>
              </div>`
              const savedDraft = session.drafts[wordIndex] || ''
              return `<button type="button" class="word-slot pending ${savedDraft ? 'has-draft' : ''}" data-action="select-word" data-index="${wordIndex}" aria-label="选择第 ${wordIndex + 1} 个单词槽">${savedDraft ? `<strong class="${fitWordClass(savedDraft)}">${escapeHtml(savedDraft)}</strong>` : ''}<i></i></button>`
            }).join('')}
          </div>
          <div class="answer-meta">
            <span class="attempt-status ${session.wordError ? 'error' : ''}" role="status">${session.wordError ? `这个词还不正确，已错误 ${attempts} 次。请继续修改。` : '写完当前单词后按回车检查。'}</span>
            <span>${passedWords} / ${expectedWords.length} 已通过</span>
          </div>
          <div class="trainer-actions">
            <button class="text-command danger-text" type="button" data-action="reveal-answer">查看答案</button>
            <button class="primary-button" type="submit">检查单词</button>
          </div>
        </form>
      </div>
    </section>`, 'learn')
}

function highlightTarget(text, target) {
  const pattern = new RegExp(`(${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return escapeHtml(text).replace(pattern, '<mark class="target-word">$1<span>目标词</span></mark>')
}

function renderBreakdown(lesson) {
  const word = getWord(lesson.target)
  const resultLabel = session.result === 'again' ? '已加入重点复习' : session.result === 'good' ? '首次写对' : '重试后写对'
  return renderShell(`
    <section class="breakdown-page">
      <header class="trainer-topbar">
        <span class="result-chip ${session.result}">${resultLabel}</span>
        <div class="session-progress"><i style="width:${Math.round(((session.index + 1) / session.ids.length) * 100)}%"></i></div>
        <span>${session.index + 1} / ${session.ids.length}</span>
      </header>
      <div class="answer-reveal">
        <p class="eyebrow">标准句</p>
        <div class="answer-title-row">
          <h1>${highlightTarget(lesson.answerEn, word.headword)}</h1>
          ${state.settings.speech && 'speechSynthesis' in window ? `<button class="icon-command sound" data-action="speak" data-text="${escapeHtml(lesson.answerEn)}" title="朗读句子" aria-label="朗读句子">▶</button>` : ''}
        </div>
        <p class="translation">${escapeHtml(lesson.promptZh)}</p>
      </div>

      <section class="sentence-map">
        <div class="section-heading"><div><p class="eyebrow">句子地图</p><h2>按意群看清结构</h2></div></div>
        <div class="chunk-line">
          ${lesson.chunks.map((chunk, index) => `
            <div class="chunk role-${index % 5}">
              <span class="role-label">${escapeHtml(chunk.role)}</span>
              <strong>${highlightTarget(chunk.text, word.headword)}</strong>
              <small>${escapeHtml(chunk.zh)}</small>
            </div>`).join('')}
        </div>
      </section>

      <section class="target-focus">
        <div class="target-flag">本句目标词</div>
        <div class="target-main"><strong>${escapeHtml(word.headword)}</strong><span>${escapeHtml(word.ipa)}</span></div>
        <div class="target-meta"><span>${escapeHtml(word.partOfSpeech)}</span><strong>${escapeHtml(word.meaningZh)}</strong><small>常用搭配：${escapeHtml(word.collocation)}</small></div>
        ${state.settings.speech && 'speechSynthesis' in window ? `<button class="secondary-button" data-action="speak" data-text="${escapeHtml(word.headword)}">朗读单词</button>` : ''}
      </section>

      <footer class="breakdown-actions">
        <button class="primary-button" data-action="next-lesson">${session.index + 1 === session.ids.length ? '查看本轮结果' : '下一个句子'}</button>
      </footer>
    </section>`, 'learn')
}

function wordStatus(word) {
  const lesson = LESSONS.find((item) => item.target === word.id)
  const review = state.reviews[lesson?.id]
  if (!review) return ['未学习', 'new']
  if (review.focus) return ['重点复习', 'focus']
  if (review.box >= 4) return ['已掌握', 'mastered']
  return ['学习中', 'learning']
}

function renderWords() {
  const book = activeBook()
  const focusId = activeScenarioId()
  const focus = activeScenario()
  const query = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || ''
  const normalizedQuery = query.toLowerCase()
  const bookWords = getWordsForBook(book.id)
  const scopedWords = focusId === 'all'
    ? bookWords
    : bookWords.filter((word) => word.scenarioRefs.some((ref) => ref.scenarioId === focusId))
  const words = scopedWords.filter((word) => word.id.includes(normalizedQuery) || word.headword.toLowerCase().includes(normalizedQuery) || word.meaningZh.includes(query))
  const visibleWords = words.slice(0, wordRenderLimit)
  const learned = scopedWords.filter((word) => {
    const lesson = LESSONS.find((item) => item.target === word.id)
    return lesson && state.reviews[lesson.id]
  }).length
  const coverage = book.referenceSize ? Math.min(100, Math.round((bookWords.length / book.referenceSize) * 100)) : null
  return renderShell(`
    <header class="page-header"><div><p class="eyebrow">${book.code} 词书路线</p><h1>词库</h1><p>实际收录 ${bookWords.length} 词${book.referenceSize ? ` · 参考规模 ${book.referenceSize} 词 · 当前覆盖 ${coverage}%` : ' · 按开发场景持续扩展'}${focus ? ` · ${focus.name} ${scopedWords.length} 词` : ''}，已学习 ${learned}。</p></div></header>
    <section class="library-tools">
      <form id="word-search"><label for="word-query">搜索词汇</label><div class="search-field"><input id="word-query" name="query" value="${escapeHtml(query)}" placeholder="输入英文或中文"><button type="submit">搜索</button></div></form>
      <div class="library-filters"><div class="level-switch book-switch" role="group" aria-label="当前词书">${vocabularyBooks.map((item) => `<button data-action="set-book" data-book="${item.id}" class="${book.id === item.id ? 'active' : ''}">${item.label}</button>`).join('')}</div>${renderScenarioSelect()}</div>
    </section>
    <section class="word-table" aria-label="词汇列表">
      <div class="word-table-head"><span>单词</span><span>词义与搭配</span><span>状态</span></div>
      ${visibleWords.map((word) => {
        const [label, type] = wordStatus(word)
        return `<button class="word-row" data-action="open-word" data-id="${word.id}">
          <span class="word-name"><strong>${word.headword}</strong><small>${word.ipa} · ${word.partOfSpeech}${word.level === 'DEV' ? ` · ${word.category}` : ''}</small></span>
          <span class="word-meaning"><strong>${word.meaningZh}</strong><small>${word.collocation}</small></span>
          <span class="status-label ${type}">${label}</span>
        </button>`
      }).join('')}
    </section>
    ${visibleWords.length < words.length ? `<div class="load-more"><button class="secondary-button" data-action="load-more-words">再加载 ${Math.min(60, words.length - visibleWords.length)} 词</button><span>已显示 ${visibleWords.length} / ${words.length}</span></div>` : ''}
  `, 'words')
}

function renderPhonetics() {
  return renderShell(`
    <header class="page-header"><div><p class="eyebrow">发音基础</p><h1>音标</h1><p>把每个音标放进你熟悉的单词里。点示例词查看详情，点 ▶ 听发音。</p></div></header>
    ${PHONEME_GROUPS.map(({ key, label }) => {
      const list = PHONEMES.filter((phoneme) => phoneme.group === key)
      return `<section class="phoneme-section">
        <div class="section-heading"><div><p class="eyebrow">${label}</p><h2>${list.length} 个音素</h2></div></div>
        <div class="phoneme-grid">
          ${list.map((phoneme) => {
            const example = getWord(phoneme.example)
            const count = phonemeWords.get(phoneme.id)?.length || 0
            return `<article class="phoneme-card">
              <span class="phoneme-symbol">/${phoneme.symbol}/</span>
              <div class="phoneme-copy">
                <h3>${phoneme.name}</h3>
                <p>${phoneme.tip}</p>
              </div>
              <div class="phoneme-foot">
                <button class="phoneme-word" data-action="open-word" data-id="${example.id}">${escapeHtml(example.headword)}</button>
                ${state.settings.speech && 'speechSynthesis' in window ? `<button class="icon-command sound" data-action="speak" data-text="${escapeHtml(example.headword)}" title="朗读示例词" aria-label="朗读 ${escapeHtml(example.headword)}">▶</button>` : ''}
                <span class="phoneme-count">${count} 词</span>
              </div>
            </article>`
          }).join('')}
        </div>
      </section>`
    }).join('')}
  `, 'phonetics')
}

function renderReading() {
  const book = activeBook()
  const focusId = activeScenarioId()
  const articles = getArticlesForBook(book.id).filter((article) => focusId === 'all' || article.scenarioId === focusId)
  return renderShell(`
    <header class="page-header"><div><p class="eyebrow">${book.code} · 把词放回文章</p><h1>分级阅读</h1><p>短篇、可完成、能反馈。点开文中的目标词，加入后续句子任务。</p></div></header>
    <section class="reading-tools">${renderScenarioSelect('阅读场景')}<span>${articles.length} 篇文章</span></section>
    <section class="article-list">
      ${articles.map((article, index) => {
        const progress = state.articleProgress[article.id]
        return `<article class="article-row">
          <div class="article-count">${String(index + 1).padStart(2, '0')}</div>
          <div class="article-info"><div><span>${article.level}</span><span>${article.minutes} 分钟</span>${progress?.completed ? `<span>最高 ${progress.bestScore}/3</span>` : ''}</div><h2>${article.title}</h2><p>${article.summary}</p></div>
          <button class="secondary-button" data-action="open-article" data-id="${article.id}">${progress?.completed ? '再次阅读' : '开始阅读'}</button>
        </article>`
      }).join('')}
    </section>
  `, 'reading')
}

function linkArticleWords(paragraph) {
  return paragraph.split(/([A-Za-z][A-Za-z'-]*)/g).map((token) => {
    const wordId = articleWordIds.get(token.toLowerCase())
    return wordId
      ? `<button class="inline-word" data-action="open-word" data-id="${wordId}">${escapeHtml(token)}</button>`
      : escapeHtml(token)
  }).join('')
}

function renderArticle(articleId) {
  const article = ARTICLES.find((item) => item.id === articleId)
  if (!article) return renderShell(`<section class="empty-state"><h1>没有找到这篇文章</h1><a href="#/reading">返回阅读库</a></section>`, 'reading')
  return renderShell(`
    <article class="reader">
      <a class="back-link" href="#/reading">← 返回阅读库</a>
      <header><div><span>${article.level}</span><span>${article.minutes} 分钟</span></div><h1>${article.title}</h1><p>${article.summary}</p></header>
      <div class="reader-body">${article.paragraphs.map((paragraph) => `<p>${linkArticleWords(paragraph)}</p>`).join('')}</div>
      <section class="quiz">
        <p class="eyebrow">阅读理解</p><h2>用 3 道题检查理解</h2>
        <form id="quiz-form" data-id="${article.id}">
          ${article.questions.map((question, qIndex) => `<fieldset><legend><span>${qIndex + 1}</span>${question.text}</legend>${question.choices.map((choice, cIndex) => `<label><input type="radio" name="q${qIndex}" value="${cIndex}" ${quizDraft[article.id]?.[qIndex] === cIndex ? 'checked' : ''}><span>${choice}</span></label>`).join('')}</fieldset>`).join('')}
          <button class="primary-button" type="submit">提交答案</button>
        </form>
        ${state.articleProgress[article.id]?.lastScore !== undefined ? `<div class="quiz-result"><strong>${state.articleProgress[article.id].lastScore} / 3</strong><span>本次得分 · 最高 ${state.articleProgress[article.id].bestScore} / 3</span></div>` : ''}
      </section>
    </article>
  `, 'reading')
}

function renderProgress() {
  const book = activeBook()
  const stats = getStats(state, book.id)
  const recent = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - offset))
    return { key: localDateKey(date), label: new Intl.DateTimeFormat('zh-CN', { weekday: 'short' }).format(date) }
  })
  return renderShell(`
    <header class="page-header"><div><p class="eyebrow">${book.code} · 学习留下痕迹</p><h1>进度</h1><p>这里记录坚持，不制造压力。重点词比漂亮数字更值得关注。</p></div></header>
    <section class="stat-grid">
      <div class="stat-primary"><span>连续学习</span><strong>${stats.streak}<small>天</small></strong><p>今天完成任意一次句子或阅读即可延续。</p></div>
      <div><span>已学习</span><strong>${stats.studied}</strong><p>进入复习计划的词</p></div>
      <div><span>已掌握</span><strong>${stats.mastered}</strong><p>达到长期复习阶段</p></div>
      <button class="focus-stat stat-action" data-action="start-review" ${stats.focus === 0 ? 'disabled' : ''} aria-label="复习 ${stats.focus} 个重点词"><span>重点复习</span><strong>${stats.focus}</strong><p>查看过答案，需优先回顾</p></button>
      <div><span>完成阅读</span><strong>${stats.articles}</strong><p>提交过理解题的文章</p></div>
    </section>
    <section class="activity-band"><div><p class="eyebrow">最近七天</p><h2>学习节奏</h2></div><div class="activity-days">${recent.map((day) => `<div class="${state.activityDates.includes(day.key) ? 'active' : ''}"><i></i><span>${day.label}</span></div>`).join('')}</div></section>
  `, 'progress')
}

function renderSettings() {
  const book = activeBook()
  const actual = getWordsForBook(book.id).length
  return renderShell(`
    <header class="page-header"><div><p class="eyebrow">调整目标</p><h1>设置</h1><p>更改目标不会删除之前的学习记录。</p></div></header>
    <form class="settings-form" id="settings-form">
      <section><div><h2>词书路线</h2><p>当前 ${book.label}：已收录 ${actual}${book.referenceSize ? ` / 参考 ${book.referenceSize}` : ''} 词，每日基础 ${book.dailyQuota} 个新词。</p></div><div class="segmented book-segment">${vocabularyBooks.map((item) => `<label><input type="radio" name="book" value="${item.id}" ${book.id === item.id ? 'checked' : ''}><span>${item.label}</span></label>`).join('')}</div></section>
      <section><div><h2>答案朗读</h2><p>作答时不会提供朗读，仅答案揭示后可用。</p></div><label class="toggle"><input type="checkbox" name="speech" ${state.settings.speech ? 'checked' : ''}><span></span></label></section>
      <button class="primary-button" type="submit">保存设置</button>
    </form>
    <section class="danger-zone"><div><h2>重置学习记录</h2><p>删除本设备上的全部学习进度和设置，此操作无法恢复。</p></div><button class="danger-button" data-action="reset-data">重置数据</button></section>
  `, 'settings')
}

function renderWordDrawer(wordId) {
  const word = getWord(wordId)
  if (!word) return ''
  const saved = state.savedWords.includes(word.id)
  const lesson = LESSONS.find((item) => item.target === word.id)
  return `<div class="drawer-backdrop" data-action="close-word"></div><aside class="word-drawer" aria-label="单词详情">
    <button class="drawer-close" data-action="close-word" aria-label="关闭">×</button>
    <p class="eyebrow">${word.bookRefs.map((ref) => getVocabularyBook(ref.bookId).label).join(' · ')} · ${word.partOfSpeech}</p>
    <div class="drawer-word"><h2>${word.headword}</h2><span>${word.ipa}</span></div>
    <strong class="drawer-meaning">${word.meaningZh}</strong>
    <div class="drawer-example"><span>常用搭配</span><strong>${word.collocation}</strong></div>
    ${lesson ? `<div class="drawer-sentence"><span>学习句</span><p>${highlightTarget(lesson.answerEn, word.headword)}</p><small>${lesson.promptZh}</small></div>` : ''}
    <div class="drawer-actions">
      ${state.settings.speech && 'speechSynthesis' in window ? `<button class="secondary-button" data-action="speak" data-text="${word.headword}">朗读</button>` : ''}
      <button class="primary-button" data-action="toggle-save" data-id="${word.id}">${saved ? '移出生词' : '加入生词'}</button>
    </div>
  </aside>`
}

function render() {
  applyTheme()
  if (!state.onboarded) {
    renderOnboarding()
    return
  }
  const current = route()
  if (current === 'learn') root.innerHTML = renderTrainer()
  else if (current === 'words') root.innerHTML = renderWords()
  else if (current === 'phonetics') root.innerHTML = renderPhonetics()
  else if (current === 'reading') root.innerHTML = renderReading()
  else if (current.startsWith('article/')) root.innerHTML = renderArticle(current.split('/')[1])
  else if (current === 'progress') root.innerHTML = renderProgress()
  else if (current === 'settings') root.innerHTML = renderSettings()
  else root.innerHTML = renderToday()
}

function createSession(ids) {
  if (!ids.length) return false
  session = { ids, index: 0, attempts: 0, draft: '', drafts: [], accepted: [], wordIndex: 0, wordError: false, result: null, good: 0, hard: 0, again: 0 }
  navigate('learn')
  return true
}

function startToday() {
  const book = activeBook()
  const plan = getDailyPlan(state)
  let ids = [...plan.dueIds, ...plan.newIds].filter((id) => !plan.completedIds.includes(id))

  if (!ids.length) {
    ids = appendLearningBatch(state)
    if (ids.length) {
      persist()
    }
  }

  if (!ids.length) {
    ids = getLessonsForBook(book.id)
      .filter((lesson) => state.reviews[lesson.id])
      .sort((a, b) => Number(state.reviews[b.id].focus) - Number(state.reviews[a.id].focus)
        || new Date(state.reviews[a.id].reviewedAt) - new Date(state.reviews[b.id].reviewedAt))
      .slice(0, book.dailyQuota)
      .map((lesson) => lesson.id)
  }

  createSession(ids)
}

function startReview() {
  const book = activeBook()
  const ids = getLessonsForBook(book.id)
    .filter((lesson) => state.reviews[lesson.id]?.focus)
    .sort((a, b) => new Date(state.reviews[a.id].reviewedAt) - new Date(state.reviews[b.id].reviewedAt))
    .map((lesson) => lesson.id)
  createSession(ids)
}

root.addEventListener('input', (event) => {
  if (event.target.id === 'word-answer' && session) {
    session.draft = event.target.value
    session.drafts[session.wordIndex] = event.target.value
    session.wordError = false
    event.target.setAttribute('aria-invalid', 'false')
    event.target.closest('.word-slot')?.classList.remove('wrong')
    const status = document.querySelector('.attempt-status')
    if (status) {
      status.classList.remove('error')
      status.textContent = '写完当前单词后按回车检查。'
    }
  }
})

root.addEventListener('submit', (event) => {
  event.preventDefault()
  if (event.target.id === 'onboarding-form') {
    const data = new FormData(event.target)
    state.onboarded = true
    updateVocabularyBook(data.get('book'))
    persist(); render(); return
  }
  if (event.target.id === 'word-form') {
    const lesson = getLesson(session.ids[session.index])
    const expectedWords = sentenceTokens(lesson.answerEn)
    const answer = String(new FormData(event.target).get('word') || '')
    session.draft = answer
    session.drafts[session.wordIndex] = answer
    if (isCorrectWord(answer, expectedWords[session.wordIndex])) {
      const previousWordIndex = session.wordIndex
      session.accepted[session.wordIndex] = expectedWords[session.wordIndex]
      session.drafts[session.wordIndex] = ''
      session.draft = ''
      session.wordError = false
      if (session.accepted.filter(Boolean).length === expectedWords.length) {
        session.result = session.attempts === 0 ? 'good' : 'hard'
        session[session.result] += 1
        completeLesson(state, lesson.id, session.result)
        persist(); render()
      } else {
        for (let offset = 1; offset <= expectedWords.length; offset += 1) {
          const candidate = (session.wordIndex + offset) % expectedWords.length
          if (!session.accepted[candidate]) {
            session.wordIndex = candidate
            session.draft = session.drafts[candidate] || ''
            break
          }
        }
        if (!moveWordInput(previousWordIndex, session.wordIndex, expectedWords[previousWordIndex])) {
          render()
          restoreWordInputFocus()
        }
      }
    } else {
      session.attempts += 1
      session.wordError = true
      render()
      restoreWordInputFocus(true)
    }
    return
  }
  if (event.target.id === 'word-search') {
    const query = new FormData(event.target).get('query')
    location.hash = `#/words?q=${encodeURIComponent(query)}`
    render(); return
  }
  if (event.target.id === 'quiz-form') {
    const article = ARTICLES.find((item) => item.id === event.target.dataset.id)
    const data = new FormData(event.target)
    const answers = article.questions.map((_, index) => Number(data.get(`q${index}`)))
    quizDraft[article.id] = answers
    if (answers.some(Number.isNaN)) {
      window.alert('请完成全部 3 道题后再提交。')
      return
    }
    const score = answers.filter((answer, index) => answer === article.questions[index].answer).length
    const previous = state.articleProgress[article.id]
    state.articleProgress[article.id] = { completed: true, lastScore: score, bestScore: Math.max(score, previous?.bestScore || 0), completedAt: new Date().toISOString() }
    const plan = getDailyPlan(state)
    plan.readingDone = true
    markActivity(state)
    persist(); render(); return
  }
  if (event.target.id === 'settings-form') {
    const data = new FormData(event.target)
    updateVocabularyBook(data.get('book'))
    state.settings.speech = data.get('speech') === 'on'
    persist(); render(); return
  }
})

root.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]')
  if (!trigger) return
  const action = trigger.dataset.action
  if (action === 'start-today') startToday()
  if (action === 'start-review') startReview()
  if (action === 'reveal-answer') {
    if (!window.confirm('查看答案后，这个词会被标记为重点复习。确定查看吗？')) return
    const lesson = getLesson(session.ids[session.index])
    session.result = 'again'; session.again += 1
    completeLesson(state, lesson.id, 'again')
    persist(); render()
  }
  if (action === 'next-lesson') {
    session = {
      ...session,
      index: session.index + 1,
      attempts: 0,
      draft: '',
      drafts: [],
      accepted: [],
      wordIndex: 0,
      wordError: false,
      result: null,
    }
    render()
    restoreWordInputFocus()
  }
  if (action === 'select-word') {
    const nextIndex = Number(trigger.dataset.index)
    if (!Number.isInteger(nextIndex) || session?.accepted[nextIndex]) return
    const previousIndex = session.wordIndex
    session.drafts[session.wordIndex] = session.draft
    session.wordIndex = nextIndex
    session.draft = session.drafts[nextIndex] || ''
    session.wordError = false
    if (!moveWordInput(previousIndex, nextIndex)) {
      render()
      restoreWordInputFocus()
    }
  }
  if (action === 'focus-word') restoreWordInputFocus()
  if (action === 'speak') speak(trigger.dataset.text)
  if (action === 'open-word') { selectedWordId = trigger.dataset.id; render() }
  if (action === 'close-word') { selectedWordId = null; render() }
  if (action === 'toggle-save') {
    const id = trigger.dataset.id
    state.savedWords = state.savedWords.includes(id) ? state.savedWords.filter((item) => item !== id) : [...state.savedWords, id]
    persist(); render()
  }
  if (action === 'open-article') navigate(`article/${trigger.dataset.id}`)
  if (action === 'set-book') { updateVocabularyBook(trigger.dataset.book); persist(); render() }
  if (action === 'load-more-words') { wordRenderLimit += 60; render() }
  if (action === 'reset-data') {
    if (!window.confirm('确定删除本设备上的全部学习记录吗？此操作无法恢复。')) return
    localStorage.removeItem(STORAGE_KEY)
    state = defaultState(); session = null; selectedWordId = null
    render()
  }
})

root.addEventListener('change', (event) => {
  if (event.target.id !== 'scenario-focus') return
  if (setScenarioFocus(state, event.target.value)) {
    wordRenderLimit = 60
    persist()
  }
  render()
})

window.addEventListener('hashchange', () => {
  selectedWordId = null
  render()
  if (route() === 'learn') restoreWordInputFocus()
})
render()
