import test from 'node:test'
import assert from 'node:assert/strict'
import { VOCABULARY_BOOKS, appendLearningBatch, completeLesson, defaultState, getDailyPlan, getNewLessonCandidates, getRecommendedArticle, getStats, getVocabularyBook, isCorrectSentence, isCorrectWord, loadState, normalizeSentence, scheduleReview, sentenceTokens, getStreak, setScenarioFocus, setVocabularyBook } from '../src/learning.js'
import { ARTICLES, LESSONS, SCENARIOS, WORDS, getArticlesForBook, getLessonsForBook, getScenario, getScenariosForBook, getWord, getWordsForBook } from '../src/data.js'
import { PHONEMES, buildPhonemeWords, tokenizeIpa } from '../src/phonemes.js'

test('sentence matching ignores case, outer spaces, and final punctuation', () => {
  assert.equal(isCorrectSentence('  WE drink water every morning!!! ', 'We drink water every morning.'), true)
})

test('sentence matching keeps word form, contraction, and order strict', () => {
  assert.equal(isCorrectSentence('We drinks water every morning', 'We drink water every morning.'), false)
  assert.equal(isCorrectSentence('We are running out of time', "We're running out of time."), false)
  assert.equal(normalizeSentence('Time we have'), 'time we have')
})

test('sentence tokens expose count without changing contractions', () => {
  assert.deepEqual(sentenceTokens("We're running out of time."), ["We're", 'running', 'out', 'of', 'time'])
})

test('word checks ignore case and final punctuation but keep contractions strict', () => {
  assert.equal(isCorrectWord('Water.', 'water'), true)
  assert.equal(isCorrectWord('we are', "we're"), false)
  assert.equal(isCorrectWord('running', 'run'), false)
})

test('viewing an answer creates a focused again review', () => {
  const now = new Date('2026-07-28T10:00:00.000Z')
  const result = scheduleReview(undefined, 'again', now)
  assert.equal(result.focus, true)
  assert.equal(result.box, 0)
  assert.equal(result.due, '2026-07-28T10:10:00.000Z')
})

test('a retry cannot receive the good interval', () => {
  const now = new Date('2026-07-28T10:00:00.000Z')
  const hard = scheduleReview(undefined, 'hard', now)
  const good = scheduleReview(undefined, 'good', now)
  assert.ok(new Date(hard.due) < new Date(good.due))
})

test('streak counts consecutive local dates', () => {
  const today = new Date(2026, 6, 28, 12)
  assert.equal(getStreak(['2026-07-26', '2026-07-27', '2026-07-28'], today), 3)
})

test('content library grows from scenario coverage instead of fixed totals', () => {
  assert.equal(WORDS.length, LESSONS.length)
  assert.ok(WORDS.length > 800)
  assert.ok(WORDS.filter((word) => word.level === 'A1').length > 200)
  assert.ok(WORDS.filter((word) => word.level === 'A2').length > 300)
  assert.ok(WORDS.filter((word) => word.level === 'DEV').length > 300)
  assert.equal(ARTICLES.length, 56)
  assert.equal(ARTICLES.filter((article) => article.level === 'DEV').length, 22)
  assert.ok(ARTICLES.every((article) => article.questions.length === 3))
  assert.ok(LESSONS.every((lesson) => lesson.chunks.some((chunk) => chunk.text.toLowerCase().includes(lesson.target))))
})

test('all words and lessons satisfy the content contract', () => {
  assert.equal(new Set(WORDS.map((word) => word.id)).size, WORDS.length)
  assert.equal(new Set(WORDS.map((word) => word.headword.toLowerCase())).size, WORDS.length)
  assert.equal(new Set(LESSONS.map((lesson) => lesson.id)).size, LESSONS.length)
  assert.equal(new Set(LESSONS.map((lesson) => lesson.target)).size, LESSONS.length)

  const lessonsByTarget = new Map(LESSONS.map((lesson) => [lesson.target, lesson]))
  for (const word of WORDS) {
    assert.ok(word.id && word.headword && word.ipa && word.partOfSpeech && word.meaningZh && word.collocation && word.category)
    assert.ok(Array.isArray(word.scenarioRefs), `Missing scenario refs field for ${word.id}`)
    assert.ok(Array.isArray(word.bookRefs) && word.bookRefs.length, `Missing book refs field for ${word.id}`)
    assert.ok(word.bookRefs.every((ref) => VOCABULARY_BOOKS[ref.bookId]), `Invalid book ref for ${word.id}`)
    assert.match(word.ipa, /^\/.+\/$/u)
    const lesson = lessonsByTarget.get(word.id)
    assert.ok(lesson, `Missing lesson for ${word.id}`)
    assert.equal(lesson.level, word.level)
    assert.ok(lesson.promptZh && lesson.answerEn && lesson.chunks.length)
    assert.ok(lesson.answerEn.toLowerCase().includes(word.headword.toLowerCase()), `Target not found in answer: ${word.id}`)
    assert.ok(lesson.chunks.some((chunk) => chunk.text.toLowerCase().includes(word.headword.toLowerCase())), `Target not found in chunks: ${word.id}`)
    assert.ok(lesson.chunks.every((chunk) => chunk.text && chunk.role && chunk.zh))
    if (word.level === 'DEV') assert.ok(sentenceTokens(lesson.answerEn).length >= 6 && sentenceTokens(lesson.answerEn).length <= 16)
  }
})

test('legacy DEV category minimums and display headwords remain compatible', () => {
  const expected = new Map([
    ['编程基础与架构', 45], ['前端开发', 35], ['后端与接口', 40], ['数据与数据库', 35],
    ['Git 与团队协作', 30], ['测试日志与排错', 35], ['DevOps 云服务与发布', 40],
    ['安全与性能', 20], ['产品敏捷与项目沟通', 20],
  ])
  const actual = new Map()
  for (const word of WORDS.filter((word) => word.level === 'DEV')) actual.set(word.category, (actual.get(word.category) || 0) + 1)
  for (const [category, count] of expected) assert.ok(actual.get(category) >= count, `${category} lost legacy entries`)
  assert.equal(WORDS.find((word) => word.id === 'api').headword, 'API')
  assert.equal(WORDS.find((word) => word.id === 'html').headword, 'HTML')
  assert.equal(WORDS.find((word) => word.id === 'sql').headword, 'SQL')
})

test('all 44 scenarios cover both tiers and five capabilities', () => {
  assert.equal(SCENARIOS.length, 44)
  assert.deepEqual(
    ['daily', 'expression', 'developer'].map((goal) => SCENARIOS.filter((scenario) => scenario.goal === goal).length),
    [14, 14, 16],
  )
  const words = new Map(WORDS.map((word) => [word.id, word]))
  const lessons = new Map(LESSONS.map((lesson) => [lesson.target, lesson]))
  for (const scenario of SCENARIOS) {
    assert.equal(getScenario(scenario.id), scenario)
    for (const tier of ['core', 'extended']) {
      assert.deepEqual(Object.keys(scenario.tiers[tier]).sort(), ['action', 'description', 'entity', 'interaction', 'problem'])
      for (const ids of Object.values(scenario.tiers[tier])) {
        assert.ok(ids.length)
        for (const id of ids) {
          assert.equal(words.get(id)?.level, scenario.level, `${scenario.id} has invalid word ${id}`)
          assert.equal(lessons.get(id)?.level, scenario.level, `${scenario.id} has no lesson for ${id}`)
        }
      }
    }
  }
  assert.equal(new Set(SCENARIOS.map((scenario) => scenario.id)).size, 44)
  assert.equal(ARTICLES.filter((article) => article.id.startsWith('scenario-article-')).length, 44)
  assert.ok(ARTICLES.every((article) => article.scenarioId && getScenario(article.scenarioId)?.level === article.level))
})

test('vocabulary books define exam references and base learning batches', () => {
  assert.deepEqual(
    Object.values(VOCABULARY_BOOKS).map(({ id, referenceSize, dailyQuota }) => ({ id, referenceSize, dailyQuota })),
    [
      { id: 'cet4', referenceSize: 4500, dailyQuota: 10 },
      { id: 'cet6', referenceSize: 5500, dailyQuota: 8 },
      { id: 'ielts', referenceSize: 8000, dailyQuota: 6 },
      { id: 'developer', referenceSize: null, dailyQuota: 6 },
    ],
  )
  assert.equal(getVocabularyBook('unknown').id, 'cet4')
  assert.deepEqual(Object.values(VOCABULARY_BOOKS).map((book) => getWordsForBook(book.id).length), [632, 632, 632, 371])
  assert.deepEqual(Object.values(VOCABULARY_BOOKS).map((book) => getArticlesForBook(book.id).length), [34, 34, 34, 22])
  assert.deepEqual(Object.values(VOCABULARY_BOOKS).map((book) => getScenariosForBook(book.id).length), [28, 28, 28, 16])
})

test('legacy lesson ids remain stable and vocabulary book plans stay isolated', () => {
  assert.equal(LESSONS.find((lesson) => lesson.id === 'lesson-01').target, 'water')
  assert.equal(LESSONS.find((lesson) => lesson.id === 'lesson-30').target, 'remember')
  assert.equal(LESSONS.find((lesson) => lesson.id === 'lesson-31').target, 'improve')
  assert.equal(LESSONS.find((lesson) => lesson.id === 'lesson-60').target, 'experience')
  assert.equal(LESSONS.filter((lesson) => /^lesson-a1-(?:0(?:3[1-9]|[4-9]\d)|1\d\d|200)$/u.test(lesson.id)).length, 170)
  assert.equal(LESSONS.filter((lesson) => /^lesson-a2-(?:0(?:3[1-9]|[4-9]\d)|[12]\d\d|300)$/u.test(lesson.id)).length, 270)
  assert.equal(LESSONS.filter((lesson) => /^lesson-dev-(?:00[1-9]|0[1-9]\d|[12]\d\d|300)$/u.test(lesson.id)).length, 300)

  const state = defaultState()
  state.settings.book = 'developer'
  const plan = getDailyPlan(state, new Date('2026-07-28T12:00:00'))
  assert.equal(plan.newIds.length, 6)
  assert.equal(new Set(plan.newIds).size, 6)
  assert.ok(plan.newIds.every((id) => LESSONS.find((lesson) => lesson.id === id).level === 'DEV'))
})

test('legacy v1 settings map to books while preserving today snapshot', () => {
  for (const [settings, expectedBook] of [
    [{ level: 'A1' }, 'cet4'], [{ goal: 'daily' }, 'cet4'],
    [{ level: 'A2' }, 'cet6'], [{ goal: 'expression' }, 'cet6'],
    [{ level: 'DEV' }, 'developer'], [{ goal: 'developer' }, 'developer'],
  ]) {
    const mapped = loadState({ getItem: () => JSON.stringify({ schemaVersion: 1, settings }) })
    assert.equal(mapped.settings.book, expectedBook)
  }

  const today = '2026-07-28'
  const legacySnapshot = { date: today, dueIds: [], newIds: ['lesson-dev-001', 'lesson-dev-002', 'lesson-dev-003'], completedIds: [], readingDone: false }
  const storage = {
    getItem: () => JSON.stringify({
      schemaVersion: 1,
      onboarded: true,
      settings: { level: 'DEV', dailyQuota: 3, theme: 'dark', speech: false },
      reviews: {},
      savedWords: [],
      articleProgress: {},
      activityDates: [],
      dailySnapshots: { [today]: legacySnapshot },
    }),
  }
  const state = loadState(storage)
  assert.deepEqual(state.settings, {
    book: 'developer', theme: 'dark', speech: false,
    scenarioFocus: { cet4: 'all', cet6: 'all', ielts: 'all', developer: 'all' },
  })
  assert.deepEqual(getDailyPlan(state, new Date('2026-07-28T12:00:00')), legacySnapshot)

  const nextPlan = getDailyPlan(state, new Date('2026-07-29T12:00:00'))
  assert.equal(nextPlan.newIds.length, 6)
  assert.ok(nextPlan.newIds.every((id) => LESSONS.find((lesson) => lesson.id === id).level === 'DEV'))
})

test('overlapping exam books share one word, lesson, and review state', () => {
  const water = WORDS.find((word) => word.id === 'water')
  assert.deepEqual(water.bookRefs.map((ref) => ref.bookId), ['cet4', 'cet6', 'ielts'])
  assert.equal(getWordsForBook('cet4').find((word) => word.id === 'water'), water)
  assert.equal(getWordsForBook('cet6').find((word) => word.id === 'water'), water)
  assert.equal(getLessonsForBook('ielts').find((lesson) => lesson.target === 'water').id, 'lesson-01')

  const state = defaultState()
  state.reviews['lesson-01'] = { box: 1, focus: false }
  assert.equal(getStats(state, 'cet4').studied, 1)
  assert.equal(getStats(state, 'cet6').studied, 1)
  assert.equal(getStats(state, 'ielts').studied, 1)
})

test('switching vocabulary books rebuilds today only and preserves history', () => {
  const now = new Date('2026-07-28T12:00:00')
  const state = defaultState()
  const plan = getDailyPlan(state, now)
  state.reviews['lesson-01'] = { box: 1, focus: false }
  state.savedWords.push('water')
  assert.equal(plan.bookId, 'cet4')
  assert.equal(setVocabularyBook(state, 'ielts', now), true)
  assert.equal(state.dailySnapshots['2026-07-28'], undefined)
  assert.ok(state.reviews['lesson-01'])
  assert.deepEqual(state.savedWords, ['water'])
  const nextPlan = getDailyPlan(state, now)
  assert.equal(nextPlan.bookId, 'ielts')
  assert.equal(nextPlan.newIds.length, 6)
})

test('scenario focus prioritizes saved, core, extended, then route fallback', () => {
  const state = defaultState()
  state.savedWords = ['computer']
  setScenarioFocus(state, 'daily-personal-family', new Date('2026-07-28T12:00:00'))
  const candidates = getNewLessonCandidates(state)
  assert.equal(candidates[0].target, 'computer')
  const core = new Set(Object.values(getScenario('daily-personal-family').tiers.core).flat())
  const extended = new Set(Object.values(getScenario('daily-personal-family').tiers.extended).flat())
  const coreIndexes = [...core].map((id) => candidates.findIndex((lesson) => lesson.target === id))
  const extendedIndexes = [...extended].map((id) => candidates.findIndex((lesson) => lesson.target === id))
  assert.ok(Math.max(...coreIndexes) < Math.min(...extendedIndexes))

  for (const id of [...core, ...extended]) {
    const lesson = LESSONS.find((item) => item.target === id)
    state.reviews[lesson.id] = { due: '2099-01-01T00:00:00.000Z' }
  }
  const fallback = getNewLessonCandidates(state)
  assert.ok(fallback.length)
  assert.ok(!core.has(fallback[0].target) && !extended.has(fallback[0].target))
})

test('switching focus preserves completed work and replaces unfinished new lessons', () => {
  const now = new Date('2026-07-28T12:00:00')
  const state = defaultState()
  const plan = getDailyPlan(state, now)
  const completedId = plan.newIds[0]
  completeLesson(state, completedId, 'good', now)
  const previousUnfinished = new Set(plan.newIds.slice(1))
  assert.equal(setScenarioFocus(state, 'daily-digital-life', now), true)
  assert.ok(plan.completedIds.includes(completedId))
  assert.ok(plan.newIds.includes(completedId))
  assert.equal(plan.scenarioId, 'daily-digital-life')
  assert.ok(plan.newIds.slice(1).some((id) => !previousUnfinished.has(id)))
  assert.equal(getScenario(ARTICLES.find((article) => article.id === plan.articleId).scenarioId).id, 'daily-digital-life')
})

test('continued learning appends non-duplicated scenario-aware batches', () => {
  const now = new Date('2026-07-28T12:00:00')
  const state = defaultState()
  setScenarioFocus(state, 'daily-digital-life', now)
  const plan = getDailyPlan(state, now)
  const initial = new Set(plan.newIds)
  const added = appendLearningBatch(state, now)
  assert.equal(added.length, VOCABULARY_BOOKS.cet4.dailyQuota)
  assert.ok(added.every((id) => !initial.has(id)))
  assert.equal(new Set(plan.newIds).size, plan.newIds.length)
  assert.equal(getRecommendedArticle(state).scenarioId, 'daily-digital-life')
})

test('stats can be scoped to the active learning route', () => {
  const state = defaultState()
  state.reviews = {
    'lesson-01': { box: 0, focus: true },
    'lesson-31': { box: 4, focus: false },
    'lesson-dev-001': { box: 0, focus: true },
  }
  state.articleProgress = {
    'a1-morning': { completed: true },
    'dev-code-review': { completed: true },
  }
  assert.equal(getStats(state).studied, 3)
  assert.equal(getStats(state).articles, 2)
  assert.deepEqual(getStats(state, 'developer'), { studied: 1, mastered: 0, focus: 1, articles: 1, streak: 0 })
})

test('ipa tokenizer splits words into canonical phonemes', () => {
  assert.deepEqual(tokenizeIpa('/ˈwɔːtər/'), ['w', 'ɔː', 't', 'ə', 'r'])
  assert.deepEqual(tokenizeIpa('/tʃuːz/'), ['tʃ', 'uː', 'z'])
  assert.deepEqual(tokenizeIpa('/ˈhæpi/'), ['h', 'æ', 'p', 'iː'])
  assert.deepEqual(tokenizeIpa('/ˈdʒɜːrni/'), ['dʒ', 'ɜː', 'r', 'n', 'iː'])
  assert.deepEqual(tokenizeIpa(''), [])
  assert.equal(tokenizeIpa(undefined).length, 0)
})

test('every phoneme has a real example word that contains it', () => {
  const index = buildPhonemeWords(WORDS)
  assert.equal(new Set(PHONEMES.map((phoneme) => phoneme.id)).size, PHONEMES.length)
  assert.equal(PHONEMES.filter((phoneme) => phoneme.group === 'vowel').length, 11)
  assert.equal(PHONEMES.filter((phoneme) => phoneme.group === 'diphthong').length, 5)
  assert.equal(PHONEMES.filter((phoneme) => phoneme.group === 'consonant').length, 24)
  for (const phoneme of PHONEMES) {
    const word = getWord(phoneme.example)
    assert.ok(word, `${phoneme.id} example ${phoneme.example} must exist in the word bank`)
    assert.ok(tokenizeIpa(word.ipa).includes(phoneme.id), `${phoneme.example} ${word.ipa} must contain ${phoneme.id}`)
    assert.ok(index.get(phoneme.id)?.length > 0, `${phoneme.id} must have words in the bank`)
  }
})
