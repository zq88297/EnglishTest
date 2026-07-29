import {
  VOCABULARY_BOOKS,
  getArticlesForBook,
  getLessonsForBook,
  getScenario,
  getVocabularyBook,
} from './data.js'

export const STORAGE_KEY = 'wordtrail:v1'
export const SCHEMA_VERSION = 1

export { VOCABULARY_BOOKS, getVocabularyBook }

const LEGACY_BOOKS = Object.freeze({ daily: 'cet4', expression: 'cet6', developer: 'developer', A1: 'cet4', A2: 'cet6', DEV: 'developer' })
const getLegacyBookId = (settings = {}) => LEGACY_BOOKS[settings.goal] || LEGACY_BOOKS[settings.level] || 'cet4'

export const defaultState = () => ({
  schemaVersion: SCHEMA_VERSION,
  onboarded: false,
  settings: {
    book: 'cet4', theme: 'system', speech: true,
    scenarioFocus: { cet4: 'all', cet6: 'all', ielts: 'all', developer: 'all' },
  },
  reviews: {},
  savedWords: [],
  articleProgress: {},
  activityDates: [],
  dailySnapshots: {},
})

export function normalizeSentence(value) {
  return value
    .trim()
    .replace(/[.?!]+$/u, '')
    .toLocaleLowerCase('en-US')
}

export function isCorrectSentence(input, answer) {
  return normalizeSentence(input) === normalizeSentence(answer)
}

export function sentenceTokens(answer) {
  return answer.trim().replace(/[.?!]+$/u, '').split(/\s+/u).filter(Boolean)
}

export function isCorrectWord(input, expected) {
  const normalizedInput = input.trim().replace(/[.?!]+$/u, '').toLocaleLowerCase('en-US')
  const normalizedExpected = expected.trim().replace(/[.?!]+$/u, '').toLocaleLowerCase('en-US')
  return normalizedInput === normalizedExpected
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const addTime = (date, amount, unit) => {
  const next = new Date(date)
  if (unit === 'minutes') next.setMinutes(next.getMinutes() + amount)
  else next.setDate(next.getDate() + amount)
  return next.toISOString()
}

export function scheduleReview(previous, rating, now = new Date()) {
  const oldBox = previous?.box ?? 0
  if (rating === 'again') {
    return { box: 0, due: addTime(now, 10, 'minutes'), rating, focus: true, reviewedAt: now.toISOString() }
  }
  if (rating === 'hard') {
    const box = Math.max(1, oldBox)
    const intervals = [1, 1, 2, 4, 7, 14]
    return { box, due: addTime(now, intervals[Math.min(box, 5)], 'days'), rating, focus: false, reviewedAt: now.toISOString() }
  }
  const box = Math.min(5, oldBox + 1)
  const intervals = [1, 3, 7, 14, 30, 60]
  return { box, due: addTime(now, intervals[box], 'days'), rating: 'good', focus: false, reviewedAt: now.toISOString() }
}

export function loadState(storage = globalThis.localStorage) {
  if (!storage) return defaultState()
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY))
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) return defaultState()
    const defaults = defaultState()
    const storedSettings = parsed.settings || {}
    const book = VOCABULARY_BOOKS[storedSettings.book] || getVocabularyBook(getLegacyBookId(storedSettings))
    const storedFocus = storedSettings.scenarioFocus || {}
    return {
      ...defaultState(),
      ...parsed,
      settings: {
        book: book.id,
        theme: storedSettings.theme || defaults.settings.theme,
        speech: storedSettings.speech ?? defaults.settings.speech,
        scenarioFocus: {
          cet4: storedFocus.cet4 || storedFocus.daily || 'all',
          cet6: storedFocus.cet6 || storedFocus.expression || 'all',
          ielts: storedFocus.ielts || storedFocus.expression || 'all',
          developer: storedFocus.developer || 'all',
        },
      },
    }
  } catch {
    return { ...defaultState(), storageError: true }
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  storage?.setItem(STORAGE_KEY, JSON.stringify({ ...state, storageError: undefined }))
}

export function markActivity(state, date = new Date()) {
  const key = localDateKey(date)
  if (!state.activityDates.includes(key)) state.activityDates.push(key)
}

export function getScenarioFocus(state, bookId = state.settings.book) {
  const book = getVocabularyBook(bookId)
  const scenarioId = state.settings.scenarioFocus?.[book.id] || 'all'
  const scenario = getScenario(scenarioId)
  return scenario && book.scenarioGoals.includes(scenario.goal) ? scenario.id : 'all'
}

const scenarioWordIds = (scenario, tier) => new Set(Object.values(scenario.tiers[tier]).flat())

export function getNewLessonCandidates(state, excludedIds = new Set(), bookId = state.settings.book) {
  const book = getVocabularyBook(bookId)
  const focusId = getScenarioFocus(state, book.id)
  const scenario = focusId === 'all' ? null : getScenario(focusId)
  const bookLessons = getLessonsForBook(book.id)
  const eligible = (lesson) => !state.reviews[lesson.id] && !excludedIds.has(lesson.id)
  const byTarget = new Map(bookLessons.map((lesson) => [lesson.target, lesson]))
  const result = []
  const included = new Set()
  const add = (lesson) => {
    if (lesson && eligible(lesson) && !included.has(lesson.id)) {
      included.add(lesson.id)
      result.push(lesson)
    }
  }

  state.savedWords.forEach((wordId) => add(byTarget.get(wordId)))
  if (scenario) {
    for (const tier of ['core', 'extended']) {
      const ids = scenarioWordIds(scenario, tier)
      bookLessons.filter((lesson) => ids.has(lesson.target)).forEach(add)
    }
  }
  bookLessons.forEach(add)
  return result
}

export function getRecommendedArticle(state, bookId = state.settings.book) {
  const book = getVocabularyBook(bookId)
  const focusId = getScenarioFocus(state, book.id)
  const bookArticles = getArticlesForBook(book.id)
  const ordered = focusId === 'all'
    ? bookArticles
    : [...bookArticles.filter((article) => article.scenarioId === focusId), ...bookArticles.filter((article) => article.scenarioId !== focusId)]
  return ordered.find((article) => !state.articleProgress[article.id]?.completed) || ordered[0]
}

export function getDailyPlan(state, now = new Date()) {
  const key = localDateKey(now)
  const existing = state.dailySnapshots[key]
  if (existing) return existing

  const book = getVocabularyBook(state.settings.book)
  const bookLessons = getLessonsForBook(book.id)
  const due = bookLessons
    .filter((lesson) => state.reviews[lesson.id] && new Date(state.reviews[lesson.id].due) <= now)
    .sort((a, b) => new Date(state.reviews[a.id].due) - new Date(state.reviews[b.id].due))
    .map((lesson) => lesson.id)

  const newIds = getNewLessonCandidates(state).slice(0, book.dailyQuota).map((lesson) => lesson.id)
  const snapshot = {
    date: key, dueIds: due, newIds, completedIds: [], readingDone: false,
    bookId: book.id,
    scenarioId: getScenarioFocus(state),
    articleId: getRecommendedArticle(state)?.id || null,
  }
  state.dailySnapshots[key] = snapshot
  return snapshot
}

export function appendLearningBatch(state, now = new Date()) {
  const plan = getDailyPlan(state, now)
  const book = getVocabularyBook(state.settings.book)
  const plannedIds = new Set([...plan.dueIds, ...plan.newIds])
  const ids = getNewLessonCandidates(state, plannedIds)
    .slice(0, book.dailyQuota)
    .map((lesson) => lesson.id)
  plan.newIds.push(...ids)
  return ids
}

export function setScenarioFocus(state, scenarioId, now = new Date()) {
  const book = getVocabularyBook(state.settings.book)
  const scenario = getScenario(scenarioId)
  const normalized = scenario && book.scenarioGoals.includes(scenario.goal) ? scenario.id : 'all'
  if (!state.settings.scenarioFocus) state.settings.scenarioFocus = { cet4: 'all', cet6: 'all', ielts: 'all', developer: 'all' }
  if (getScenarioFocus(state, book.id) === normalized) return false
  state.settings.scenarioFocus[book.id] = normalized

  const key = localDateKey(now)
  const plan = state.dailySnapshots[key]
  if (!plan) return true
  const completed = new Set(plan.completedIds)
  const completedNewIds = plan.newIds.filter((id) => completed.has(id))
  const desiredCount = Math.max(plan.newIds.length, book.dailyQuota)
  const excluded = new Set([...plan.dueIds, ...completedNewIds])
  const replacements = getNewLessonCandidates(state, excluded, book.id)
    .slice(0, Math.max(0, desiredCount - completedNewIds.length))
    .map((lesson) => lesson.id)
  plan.newIds = [...completedNewIds, ...replacements]
  plan.scenarioId = normalized
  if (!plan.readingDone) plan.articleId = getRecommendedArticle(state, book.id)?.id || null
  return true
}

export function setVocabularyBook(state, bookId, now = new Date()) {
  const book = getVocabularyBook(bookId)
  if (state.settings.book === book.id) return false
  state.settings.book = book.id
  delete state.dailySnapshots[localDateKey(now)]
  return true
}

export function completeLesson(state, lessonId, rating, now = new Date()) {
  state.reviews[lessonId] = scheduleReview(state.reviews[lessonId], rating, now)
  const plan = getDailyPlan(state, now)
  if (!plan.completedIds.includes(lessonId)) plan.completedIds.push(lessonId)
  markActivity(state, now)
}

export function getStreak(activityDates, today = new Date()) {
  const dates = new Set(activityDates)
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (!dates.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (dates.has(localDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function getStats(state, bookId = null) {
  const lessonIds = bookId ? new Set(getLessonsForBook(bookId).map((lesson) => lesson.id)) : null
  const articleIds = bookId ? new Set(getArticlesForBook(bookId).map((article) => article.id)) : null
  const reviews = Object.entries(state.reviews).filter(([lessonId]) => !lessonIds || lessonIds.has(lessonId)).map(([, review]) => review)
  return {
    studied: reviews.length,
    mastered: reviews.filter((review) => review.box >= 4).length,
    focus: reviews.filter((review) => review.focus).length,
    articles: Object.entries(state.articleProgress).filter(([articleId, item]) => item.completed && (!articleIds || articleIds.has(articleId))).length,
    streak: getStreak(state.activityDates),
  }
}
