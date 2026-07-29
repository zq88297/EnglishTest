import { mkdir, writeFile } from 'node:fs/promises'
import { dictionary } from 'cmu-pronouncing-dictionary'
import { A1_GROUPS, A2_GROUPS } from './content-seeds/general.mjs'
import { DEV_GROUPS, DEV_SCENARIO_ADDITIONS } from './content-seeds/dev.mjs'
import { SCENARIO_CAPABILITIES, SCENARIO_SEEDS } from './content-seeds/scenarios.mjs'
import { A1_EXPANSION as FROZEN_A1 } from '../src/content/a1.js'
import { A2_EXPANSION as FROZEN_A2 } from '../src/content/a2.js'
import { DEV_CONTENT as FROZEN_DEV } from '../src/content/dev.js'

const LEGACY_IDS = new Set(`water morning family school happy book friend food house walk music clean help small buy weather tired answer open visit start finish carry wait learn speak write listen choose remember improve journey decide borrow return prepare invite explain promise protect discover compare suggest achieve continue avoid include depend notice prefer provide receive reduce share solve support travel useful possible experience`.split(' '))
const LEGACY_LEVELS = new Map([...LEGACY_IDS].map((id, index) => [id, index < 30 ? 'A1' : 'A2']))

const phonemes = {
  AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', EH: 'ɛ', ER: 'ɝ', EY: 'eɪ', IH: 'ɪ', IY: 'i', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'u',
  B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ',
}

const arpaOverrides = {
  api: 'EY1 P IY1 AY1',
  cpu: 'S IY1 P IY1 Y UW1',
  css: 'S IY1 EH1 S EH1 S',
  html: 'EY1 CH T IY1 EH1 M EH1 L',
  json: 'JH EY1 S AH0 N',
  selector: 'S AH0 L EH1 K T ER0',
  sql: 'S IY1 K W AH0 L',
  xml: 'EH1 K S EH1 M EH1 L',
}

const pronunciationParts = {
  backend: ['back', 'end'], frontend: ['front', 'end'], webpage: ['web', 'page'], stylesheet: ['style', 'sheet'],
  typescript: ['type', 'script'], javascript: ['java', 'script'], viewport: ['view', 'port'], microservice: ['micro', 'service'],
  middleware: ['middle', 'ware'], webhook: ['web', 'hook'], dataset: ['data', 'set'], workflow: ['work', 'flow'],
  changelog: ['change', 'log'], checkout: ['check', 'out'], startup: ['start', 'up'], shutdown: ['shut', 'down'],
  rollback: ['roll', 'back'], roadmap: ['road', 'map'], teammate: ['team', 'mate'], payload: ['pay', 'load'],
  endpoint: ['end', 'point'], timeout: ['time', 'out'], runtime: ['run', 'time'], firewall: ['fire', 'wall'], bottleneck: ['bottle', 'neck'],
}

function arpaToIpa(arpa) {
  return arpa.split(' ').map((token) => {
    const match = token.match(/^([A-Z]+)([012])?$/)
    if (!match) return ''
    const [, base, stress] = match
    let sound = phonemes[base] || ''
    if (base === 'AH' && stress === '0') sound = 'ə'
    if (base === 'ER' && stress === '0') sound = 'ɚ'
    if (stress === '1') sound = `ˈ${sound}`
    if (stress === '2') sound = `ˌ${sound}`
    return sound
  }).join('')
}

const missingPronunciations = []

function getIpa(item) {
  const id = item.id.toLowerCase()
  let arpa = arpaOverrides[id] || dictionary[id]
  if (!arpa && pronunciationParts[id]) {
    const parts = pronunciationParts[id].map((part) => dictionary[part]).filter(Boolean)
    if (parts.length === pronunciationParts[id].length) arpa = parts.join(' ')
  }
  if (!arpa) {
    missingPronunciations.push(id)
    return `/${item.headword.toLowerCase()}/`
  }
  return `/${arpaToIpa(arpa)}/`
}

const plainMeaning = (value) => value.replace(/[的地]$/u, '')

function makeLesson(item, id) {
  const word = item.headword
  const meaning = plainMeaning(item.meaningZh)
  if (item.level === 'DEV') {
    if (item.partOfSpeech === '动词') {
      return {
        id, target: item.id, level: item.level,
        promptZh: `工程师会在下次发布前${meaning}这项改动。`,
        answerEn: `The engineers will ${word} the change before the next release.`,
        chunks: [
          { text: 'The engineers', role: '主语', zh: '工程师' },
          { text: `will ${word}`, role: '谓语', zh: `会${meaning}` },
          { text: 'the change', role: '宾语', zh: '这项改动' },
          { text: 'before the next release', role: '时间状语', zh: '下次发布前' },
        ],
      }
    }
    if (item.partOfSpeech === '形容词') {
      return {
        id, target: item.id, level: item.level,
        promptZh: `团队需要一个${meaning}的方案来完成这次发布。`,
        answerEn: `The team needs a ${word} solution for this release.`,
        chunks: [
          { text: 'The team', role: '主语', zh: '团队' },
          { text: 'needs', role: '谓语', zh: '需要' },
          { text: `a ${word} solution`, role: '宾语', zh: `一个${meaning}的方案` },
          { text: 'for this release', role: '目的状语', zh: '为了这次发布' },
        ],
      }
    }
    return {
      id, target: item.id, level: item.level,
      promptZh: `团队在晨会中讨论了${item.meaningZh}。`,
      answerEn: `The team discussed the ${word} during the morning meeting.`,
      chunks: [
        { text: 'The team', role: '主语', zh: '团队' },
        { text: `discussed the ${word}`, role: '谓语', zh: `讨论了${item.meaningZh}` },
        { text: 'during the morning meeting', role: '时间状语', zh: '在晨会中' },
      ],
    }
  }

  if (item.partOfSpeech === '动词') {
    return {
      id, target: item.id, level: item.level,
      promptZh: `我们一起做事时经常会${meaning}。`,
      answerEn: `We often ${word} when we work together.`,
      chunks: [
        { text: 'We', role: '主语', zh: '我们' },
        { text: `often ${word}`, role: '谓语', zh: `经常${meaning}` },
        { text: 'when we work together', role: '时间状语', zh: '一起做事时' },
      ],
    }
  }
  if (item.partOfSpeech === '形容词') {
    return {
      id, target: item.id, level: item.level,
      promptZh: `我今天感觉很${meaning}。`,
      answerEn: `I feel ${word} today.`,
      chunks: [
        { text: 'I', role: '主语', zh: '我' },
        { text: 'feel', role: '系动词', zh: '感觉' },
        { text: word, role: '表语', zh: meaning },
        { text: 'today', role: '时间状语', zh: '今天' },
      ],
    }
  }
  if (item.partOfSpeech === '副词') {
    return {
      id, target: item.id, level: item.level,
      promptZh: `她${item.meaningZh}在上课前检查自己的作业。`,
      answerEn: `She ${word} checks her work before class.`,
      chunks: [
        { text: 'She', role: '主语', zh: '她' },
        { text: `${word} checks`, role: '谓语', zh: `${item.meaningZh}检查` },
        { text: 'her work', role: '宾语', zh: '自己的作业' },
        { text: 'before class', role: '时间状语', zh: '上课前' },
      ],
    }
  }
  return {
    id, target: item.id, level: item.level,
    promptZh: `我们今天在课上谈到了${item.meaningZh}。`,
    answerEn: `We talked about ${word} in class today.`,
    chunks: [
      { text: 'We', role: '主语', zh: '我们' },
      { text: `talked about ${word}`, role: '谓语', zh: `谈到了${item.meaningZh}` },
      { text: 'in class today', role: '时间状语', zh: '今天在课上' },
    ],
  }
}

function collocationFor(item) {
  if (item.level === 'DEV') {
    if (item.partOfSpeech === '动词') return `${item.headword} the change`
    if (item.partOfSpeech === '形容词') return `${item.headword} solution`
    return `discuss the ${item.headword}`
  }
  if (item.partOfSpeech === '动词') return `${item.headword} together`
  if (item.partOfSpeech === '形容词') return `feel ${item.headword}`
  if (item.partOfSpeech === '副词') return `work ${item.headword}`
  return `talk about ${item.headword}`
}

function makeContent(item, lessonId) {
  const word = {
    id: item.id.toLowerCase(), headword: item.headword, level: item.level, ipa: getIpa(item),
    partOfSpeech: item.partOfSpeech, meaningZh: item.meaningZh, collocation: collocationFor(item), category: item.category,
    scenarioRefs: [],
  }
  return { word, lesson: makeLesson(word, lessonId) }
}

const used = new Set(LEGACY_IDS)

const seedItems = {
  A1: A1_GROUPS.flatMap((group) => group.items).map((item) => ({ ...item, id: item.id.toLowerCase(), level: 'A1' })),
  A2: A2_GROUPS.flatMap((group) => group.items).map((item) => ({ ...item, id: item.id.toLowerCase(), level: 'A2' })),
  DEV: [...DEV_GROUPS.flatMap((group) => group.items), ...DEV_SCENARIO_ADDITIONS]
    .map((item) => ({ ...item, id: item.id.toLowerCase(), level: 'DEV' })),
}

const seedMaps = Object.fromEntries(Object.entries(seedItems).map(([level, items]) => {
  const map = new Map()
  for (const item of items) if (!map.has(item.id)) map.set(item.id, item)
  return [level, map]
}))

const contentByLevel = { A1: [], A2: [], DEV: [] }
const frozenByLevel = { A1: FROZEN_A1, A2: FROZEN_A2, DEV: FROZEN_DEV }

// Existing generated lessons are the compatibility ledger. Their IDs are
// frozen; every later seed receives a word-derived lesson ID.
for (const level of ['A1', 'A2', 'DEV']) {
  for (const entry of frozenByLevel[level]) {
    const item = seedMaps[level].get(entry.word.id)
    if (!item) throw new Error(`Missing frozen ${level} seed: ${entry.word.id}`)
    if (used.has(item.id)) throw new Error(`Duplicate frozen word: ${item.id}`)
    used.add(item.id)
    contentByLevel[level].push(makeContent(item, entry.lesson.id))
  }
}

for (const level of ['A1', 'A2', 'DEV']) {
  for (const item of seedItems[level]) {
    if (used.has(item.id)) continue
    used.add(item.id)
    contentByLevel[level].push(makeContent(item, `lesson-${level.toLowerCase()}-${item.id}`))
  }
}

const scenarios = structuredClone(SCENARIO_SEEDS)
const wordLevels = new Map(LEGACY_LEVELS)
for (const entries of Object.values(contentByLevel)) {
  for (const entry of entries) wordLevels.set(entry.word.id, entry.word.level)
}

const referenced = new Set()
for (const scenario of scenarios) {
  for (const tier of ['core', 'extended']) {
    for (const capability of SCENARIO_CAPABILITIES) {
      const ids = scenario.tiers[tier][capability]
      if (!ids?.length) throw new Error(`${scenario.id}: empty ${tier}.${capability}`)
      for (const id of ids) {
        if (wordLevels.get(id) !== scenario.level) throw new Error(`${scenario.id}: ${id} does not resolve to ${scenario.level}`)
        referenced.add(id)
      }
    }
  }
}

const refsByWord = new Map()
for (const scenario of scenarios) {
  for (const tier of ['core', 'extended']) {
    for (const capability of SCENARIO_CAPABILITIES) {
      for (const wordId of scenario.tiers[tier][capability]) {
        const refs = refsByWord.get(wordId) || []
        refs.push({ scenarioId: scenario.id, tier, capability })
        refsByWord.set(wordId, refs)
      }
    }
  }
}

for (const entries of Object.values(contentByLevel)) {
  for (const entry of entries) entry.word.scenarioRefs = refsByWord.get(entry.word.id) || []
}

const a1Content = contentByLevel.A1
const a2Content = contentByLevel.A2
const devContent = contentByLevel.DEV

function makeScenarioArticle(scenario) {
  const articleLead = {
    A1: [
      `${scenario.title} is part of Mia's English practice. She begins with one simple task and checks each step with a friend.`,
      'When a problem appears, Mia asks a clear question. They solve it together, write down the answer, and try the task again.',
    ],
    A2: [
      `Jordan is preparing for ${scenario.title.toLowerCase()}. Before taking action, Jordan reviews the situation, compares the choices, and confirms the important details.`,
      'A small problem changes the original plan, so Jordan explains it clearly and asks for feedback. The people involved agree on a practical next step.',
    ],
    DEV: [
      `The team is working on ${scenario.title.toLowerCase()}. They agree on a small change, document the expected behavior, and ask a teammate to review it.`,
      'A test reveals a problem before release. The team checks the evidence, fixes the cause, and records the result so the same issue is easier to prevent.',
    ],
  }[scenario.level]
  return {
    id: `scenario-article-${scenario.id}`,
    level: scenario.level,
    scenarioId: scenario.id,
    title: scenario.title,
    minutes: scenario.level === 'A1' ? 4 : scenario.level === 'A2' ? 5 : 6,
    summary: `练习“${scenario.name}”场景中的理解、互动与问题处理。`,
    paragraphs: articleLead,
    targetWordIds: [...new Set(Object.values(scenario.tiers).flatMap((tier) => Object.values(tier).flat()))].slice(0, 12),
    questions: [
      { text: 'What happens first?', choices: ['The main task begins', 'Everything is canceled', 'Nobody checks the details'], answer: 0 },
      { text: 'How do the people respond to a problem?', choices: ['They ignore it', 'They work through it together', 'They leave immediately'], answer: 1 },
      { text: 'What do they keep for later?', choices: ['A clear record', 'A secret prize', 'An empty message'], answer: 0 },
    ],
  }
}

const scenarioArticles = scenarios.map(makeScenarioArticle)

const outputDirectory = new URL('../src/content/', import.meta.url)
await mkdir(outputDirectory, { recursive: true })

async function emit(name, exportName, content) {
  const source = `// Generated by scripts/generate-content.mjs. Edit the seed files, then regenerate.\nexport const ${exportName} = ${JSON.stringify(content, null, 2)}\n`
  await writeFile(new URL(name, outputDirectory), source, 'utf8')
}

await Promise.all([
  emit('a1.js', 'A1_EXPANSION', a1Content),
  emit('a2.js', 'A2_EXPANSION', a2Content),
  emit('dev.js', 'DEV_CONTENT', devContent),
  emit('scenarios.js', 'SCENARIOS', scenarios),
  emit('scenario-articles.js', 'SCENARIO_ARTICLES', scenarioArticles),
])

console.log(`Generated ${a1Content.length} A1, ${a2Content.length} A2, ${devContent.length} DEV entries, and ${scenarioArticles.length} scenario articles.`)
if (missingPronunciations.length) console.warn(`IPA fallback used for ${missingPronunciations.length} words: ${missingPronunciations.join(', ')}`)
