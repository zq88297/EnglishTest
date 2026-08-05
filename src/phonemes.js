// 音标学习：英语音素表数据与音标切分。
// 手写维护，不参与 generate-content 生成。
// 不导入 data.js，避免循环依赖；由 app.js 传入 WORDS 构建索引。

export const PHONEMES = [
  // ---------- 单元音 ----------
  { id: 'iː', symbol: 'iː', group: 'vowel', name: '长音 iː', tip: '嘴角向两边拉开，像微笑时发出的长音。', example: 'speak' },
  { id: 'ɪ', symbol: 'ɪ', group: 'vowel', name: '短音 ɪ', tip: '比 iː 更短促放松，嘴型略收。', example: 'music' },
  { id: 'e', symbol: 'e', group: 'vowel', name: '短音 e', tip: '嘴巴微张，舌尖抵下齿，发短促的 e。', example: 'help' },
  { id: 'æ', symbol: 'æ', group: 'vowel', name: '梅花音 æ', tip: '嘴巴张大，舌位放低，声音比 e 更“开”。', example: 'happy' },
  { id: 'ɑː', symbol: 'ɑː', group: 'vowel', name: '长音 ɑː', tip: '嘴巴张得最大，舌位放低放平，发深沉的 a。', example: 'start' },
  { id: 'ɔː', symbol: 'ɔː', group: 'vowel', name: '长音 ɔː', tip: '嘴唇略圆，舌后部抬高，发长而饱满的 o。', example: 'walk' },
  { id: 'ʊ', symbol: 'ʊ', group: 'vowel', name: '短音 ʊ', tip: '嘴唇放松微圆，音短促，比 uː 靠前。', example: 'book' },
  { id: 'uː', symbol: 'uː', group: 'vowel', name: '长音 uː', tip: '嘴唇圆拢突出，发出长长的 u。', example: 'school' },
  { id: 'ʌ', symbol: 'ʌ', group: 'vowel', name: '短元音 ʌ', tip: '嘴型放松微张，舌位中部，发短促的“啊”。', example: 'sun' },
  { id: 'ɜː', symbol: 'ɜː', group: 'vowel', name: '长音 ɜː', tip: '舌位中部略抬，嘴唇放松，是带卷舌感的长音（美式）。', example: 'learn' },
  { id: 'ə', symbol: 'ə', group: 'vowel', name: '中央元音 ə', tip: '最轻松的短元音，出现在弱读位置，像“呃”。', example: 'answer' },

  // ---------- 双元音 ----------
  { id: 'eɪ', symbol: 'eɪ', group: 'diphthong', name: '双元音 eɪ', tip: '由 e 滑向 ɪ，前长后短，音势逐渐收小。', example: 'day' },
  { id: 'aɪ', symbol: 'aɪ', group: 'diphthong', name: '双元音 aɪ', tip: '嘴巴先张大，再平滑收拢滑向 ɪ。', example: 'buy' },
  { id: 'ɔɪ', symbol: 'ɔɪ', group: 'diphthong', name: '双元音 ɔɪ', tip: '由圆唇的 ɔ 滑向 ɪ，一气呵成。', example: 'avoid' },
  { id: 'aʊ', symbol: 'aʊ', group: 'diphthong', name: '双元音 aʊ', tip: '嘴巴先张大，再收圆滑向 ʊ。', example: 'house' },
  { id: 'oʊ', symbol: 'oʊ', group: 'diphthong', name: '双元音 oʊ', tip: '由 o 滑向 ʊ，嘴唇逐渐收圆。', example: 'go' },

  // ---------- 辅音 ----------
  { id: 'p', symbol: 'p', group: 'consonant', name: '清爆破音 p', tip: '双唇闭合后爆破送出气流，声带不振动。', example: 'open' },
  { id: 'b', symbol: 'b', group: 'consonant', name: '浊爆破音 b', tip: '口型同 p，但声带振动。', example: 'book' },
  { id: 't', symbol: 't', group: 'consonant', name: '清爆破音 t', tip: '舌尖抵上齿龈，爆破送气。', example: 'water' },
  { id: 'd', symbol: 'd', group: 'consonant', name: '浊爆破音 d', tip: '口型同 t，但声带振动。', example: 'food' },
  { id: 'k', symbol: 'k', group: 'consonant', name: '清爆破音 k', tip: '舌后部抵软腭，爆破送气。', example: 'clean' },
  { id: 'ɡ', symbol: 'ɡ', group: 'consonant', name: '浊爆破音 ɡ', tip: '口型同 k，但声带振动。', example: 'give' },
  { id: 'f', symbol: 'f', group: 'consonant', name: '清摩擦音 f', tip: '上齿轻咬下唇，气流摩擦而出。', example: 'friend' },
  { id: 'v', symbol: 'v', group: 'consonant', name: '浊摩擦音 v', tip: '口型同 f，但声带振动。', example: 'visit' },
  { id: 'θ', symbol: 'θ', group: 'consonant', name: '清咬舌音 θ', tip: '舌尖轻咬上下齿之间，气流摩擦。', example: 'month' },
  { id: 'ð', symbol: 'ð', group: 'consonant', name: '浊咬舌音 ð', tip: '口型同 θ，但声带振动。', example: 'weather' },
  { id: 's', symbol: 's', group: 'consonant', name: '清摩擦音 s', tip: '舌尖靠近上齿龈，气流从齿缝挤出。', example: 'listen' },
  { id: 'z', symbol: 'z', group: 'consonant', name: '浊摩擦音 z', tip: '口型同 s，但声带振动。', example: 'choose' },
  { id: 'ʃ', symbol: 'ʃ', group: 'consonant', name: '清擦音 ʃ', tip: '舌面抬起靠近上颚，嘴唇略嘟，像“sh”。', example: 'share' },
  { id: 'ʒ', symbol: 'ʒ', group: 'consonant', name: '浊擦音 ʒ', tip: '口型同 ʃ，但声带振动，像“zh”。', example: 'usually' },
  { id: 'h', symbol: 'h', group: 'consonant', name: '清擦音 h', tip: '声门轻摩擦，像呵气一样。', example: 'happy' },
  { id: 'tʃ', symbol: 'tʃ', group: 'consonant', name: '清塞擦音 tʃ', tip: '先 t 后 ʃ 连续发出，像“ch”。', example: 'choose' },
  { id: 'dʒ', symbol: 'dʒ', group: 'consonant', name: '浊塞擦音 dʒ', tip: '先 d 后 ʒ 连续发出，像“j”。', example: 'journey' },
  { id: 'm', symbol: 'm', group: 'consonant', name: '鼻音 m', tip: '双唇闭合，气流从鼻腔通过。', example: 'family' },
  { id: 'n', symbol: 'n', group: 'consonant', name: '鼻音 n', tip: '舌尖抵上齿龈，气流从鼻腔通过。', example: 'answer' },
  { id: 'ŋ', symbol: 'ŋ', group: 'consonant', name: '鼻音 ŋ', tip: '舌后部抵软腭，气流从鼻腔通过，像“ng”。', example: 'morning' },
  { id: 'l', symbol: 'l', group: 'consonant', name: '边音 l', tip: '舌尖抵上齿龈，气流从舌两侧通过。', example: 'learn' },
  { id: 'r', symbol: 'r', group: 'consonant', name: '卷舌音 r', tip: '舌尖卷起靠近上颚，美式带卷舌感。', example: 'write' },
  { id: 'w', symbol: 'w', group: 'consonant', name: '半元音 w', tip: '双唇收圆突出，快速滑向后面的元音。', example: 'water' },
  { id: 'j', symbol: 'j', group: 'consonant', name: '半元音 j', tip: '舌面抬向硬腭，像“y”，快速滑向元音。', example: 'year' },
]

export const PHONEME_GROUPS = [
  { key: 'vowel', label: '单元音' },
  { key: 'diphthong', label: '双元音' },
  { key: 'consonant', label: '辅音' },
]

// 规范音素 id → 词库音标中出现的写法（含数据噪声收编）
const PHONEME_MATCH = {
  'iː': ['iː', 'i'],
  'ɪ': ['ɪ'],
  'e': ['e', 'ɛ'],
  'æ': ['æ', 'a'],
  'ɑː': ['ɑː', 'ɑ', 'o'],
  'ɔː': ['ɔː', 'ɔ'],
  'ʊ': ['ʊ'],
  'uː': ['uː', 'u'],
  'ʌ': ['ʌ'],
  'ɜː': ['ɜː', 'ɜ', 'ɝ', 'ɚ'],
  'ə': ['ə'],
  'eɪ': ['eɪ'],
  'aɪ': ['aɪ'],
  'ɔɪ': ['ɔɪ'],
  'aʊ': ['aʊ'],
  'oʊ': ['oʊ'],
  'p': ['p'],
  'b': ['b'],
  't': ['t'],
  'd': ['d'],
  'k': ['k', 'c'],
  'ɡ': ['ɡ', 'g'],
  'f': ['f'],
  'v': ['v'],
  'θ': ['θ'],
  'ð': ['ð'],
  's': ['s'],
  'z': ['z'],
  'ʃ': ['ʃ'],
  'ʒ': ['ʒ'],
  'h': ['h'],
  'tʃ': ['tʃ'],
  'dʒ': ['dʒ'],
  'm': ['m'],
  'n': ['n'],
  'ŋ': ['ŋ'],
  'l': ['l'],
  'r': ['r'],
  'w': ['w'],
  'j': ['j'],
}

// 全部写法按长度降序排列，保证“最长匹配”优先
const ALL_SYMBOLS = Object.entries(PHONEME_MATCH)
  .flatMap(([id, symbols]) => symbols.map((symbol) => ({ symbol, id })))
  .sort((a, b) => b.symbol.length - a.symbol.length)

export function tokenizeIpa(ipa) {
  if (!ipa) return []
  const source = String(ipa).replace(/[\/ˈˌ]/g, '')
  const result = []
  let index = 0
  while (index < source.length) {
    const match = ALL_SYMBOLS.find(({ symbol }) => source.startsWith(symbol, index))
    if (match) {
      result.push(match.id)
      index += match.symbol.length
    } else {
      index += 1 // 未知字符（如个别数据的 x）跳过
    }
  }
  return result
}

export function buildPhonemeWords(words) {
  const map = new Map()
  for (const word of words) {
    const ids = new Set(tokenizeIpa(word.ipa))
    for (const id of ids) {
      if (!map.has(id)) map.set(id, [])
      map.get(id).push(word)
    }
  }
  return map
}
