import { A1_EXPANSION } from './content/a1.js'
import { A2_EXPANSION } from './content/a2.js'
import { DEV_CONTENT } from './content/dev.js'
import { DEV_ARTICLES } from './content/dev-articles.js'
import { SCENARIOS } from './content/scenarios.js'
import { SCENARIO_ARTICLES } from './content/scenario-articles.js'

export const VOCABULARY_BOOKS = Object.freeze({
  cet4: Object.freeze({
    id: 'cet4', label: '四级', code: 'CET-4', description: '大学英语四级核心词汇',
    referenceSize: 4500, dailyQuota: 10, scenarioGoals: Object.freeze(['daily', 'expression']),
  }),
  cet6: Object.freeze({
    id: 'cet6', label: '六级', code: 'CET-6', description: '大学英语六级进阶词汇',
    referenceSize: 5500, dailyQuota: 8, scenarioGoals: Object.freeze(['daily', 'expression']),
  }),
  ielts: Object.freeze({
    id: 'ielts', label: '雅思', code: 'IELTS', description: '雅思学术与生活场景词汇',
    referenceSize: 8000, dailyQuota: 6, scenarioGoals: Object.freeze(['daily', 'expression']),
  }),
  developer: Object.freeze({
    id: 'developer', label: '程序员英语', code: 'DEV', description: '软件开发全流程职场词汇',
    referenceSize: null, dailyQuota: 6, scenarioGoals: Object.freeze(['developer']),
  }),
})

const defaultBookRefs = (level) => level === 'DEV'
  ? [{ bookId: 'developer', tier: 'core' }]
  : [
      { bookId: 'cet4', tier: level === 'A1' ? 'core' : 'extended' },
      { bookId: 'cet6', tier: level === 'A1' ? 'core' : 'extended' },
      { bookId: 'ielts', tier: level === 'A1' ? 'core' : 'extended' },
    ]

const withBookRefs = (word) => ({ ...word, bookRefs: word.bookRefs || defaultBookRefs(word.level) })

const SCENARIO_REFS = new Map()
for (const scenario of SCENARIOS) {
  for (const tier of ['core', 'extended']) {
    for (const [capability, wordIds] of Object.entries(scenario.tiers[tier])) {
      for (const wordId of wordIds) {
        const refs = SCENARIO_REFS.get(wordId) || []
        refs.push({ scenarioId: scenario.id, tier, capability })
        SCENARIO_REFS.set(wordId, refs)
      }
    }
  }
}

const WORD_ROWS = [
  ['water', 'A1', '/ˈwɔːtər/', '名词', '水', 'drink water'],
  ['morning', 'A1', '/ˈmɔːrnɪŋ/', '名词', '早晨', 'every morning'],
  ['family', 'A1', '/ˈfæməli/', '名词', '家庭；家人', 'my family'],
  ['school', 'A1', '/skuːl/', '名词', '学校', 'go to school'],
  ['happy', 'A1', '/ˈhæpi/', '形容词', '高兴的', 'feel happy'],
  ['book', 'A1', '/bʊk/', '名词', '书', 'read a book'],
  ['friend', 'A1', '/frend/', '名词', '朋友', 'best friend'],
  ['food', 'A1', '/fuːd/', '名词', '食物', 'healthy food'],
  ['house', 'A1', '/haʊs/', '名词', '房子', 'a small house'],
  ['walk', 'A1', '/wɔːk/', '动词', '步行', 'walk home'],
  ['music', 'A1', '/ˈmjuːzɪk/', '名词', '音乐', 'listen to music'],
  ['clean', 'A1', '/kliːn/', '动词', '打扫；清洁', 'clean the room'],
  ['help', 'A1', '/help/', '动词', '帮助', 'help someone'],
  ['small', 'A1', '/smɔːl/', '形容词', '小的', 'a small bag'],
  ['buy', 'A1', '/baɪ/', '动词', '购买', 'buy some fruit'],
  ['weather', 'A1', '/ˈweðər/', '名词', '天气', 'nice weather'],
  ['tired', 'A1', '/ˈtaɪərd/', '形容词', '疲倦的', 'feel tired'],
  ['answer', 'A1', '/ˈænsər/', '动词', '回答', 'answer a question'],
  ['open', 'A1', '/ˈoʊpən/', '动词', '打开', 'open the window'],
  ['visit', 'A1', '/ˈvɪzɪt/', '动词', '拜访；参观', 'visit a museum'],
  ['start', 'A1', '/stɑːrt/', '动词', '开始', 'start work'],
  ['finish', 'A1', '/ˈfɪnɪʃ/', '动词', '完成', 'finish homework'],
  ['carry', 'A1', '/ˈkæri/', '动词', '携带', 'carry a bag'],
  ['wait', 'A1', '/weɪt/', '动词', '等待', 'wait for a bus'],
  ['learn', 'A1', '/lɜːrn/', '动词', '学习', 'learn English'],
  ['speak', 'A1', '/spiːk/', '动词', '说；讲', 'speak slowly'],
  ['write', 'A1', '/raɪt/', '动词', '写', 'write a note'],
  ['listen', 'A1', '/ˈlɪsən/', '动词', '听', 'listen carefully'],
  ['choose', 'A1', '/tʃuːz/', '动词', '选择', 'choose a color'],
  ['remember', 'A1', '/rɪˈmembər/', '动词', '记得', 'remember a name'],
  ['improve', 'A2', '/ɪmˈpruːv/', '动词', '提高；改善', 'improve your English'],
  ['journey', 'A2', '/ˈdʒɜːrni/', '名词', '旅程', 'a long journey'],
  ['decide', 'A2', '/dɪˈsaɪd/', '动词', '决定', 'decide to leave'],
  ['borrow', 'A2', '/ˈbɑːroʊ/', '动词', '借入', 'borrow a book'],
  ['return', 'A2', '/rɪˈtɜːrn/', '动词', '归还；返回', 'return home'],
  ['prepare', 'A2', '/prɪˈper/', '动词', '准备', 'prepare dinner'],
  ['invite', 'A2', '/ɪnˈvaɪt/', '动词', '邀请', 'invite a friend'],
  ['explain', 'A2', '/ɪkˈspleɪn/', '动词', '解释', 'explain the rule'],
  ['promise', 'A2', '/ˈprɑːmɪs/', '动词', '承诺', 'promise to help'],
  ['protect', 'A2', '/prəˈtekt/', '动词', '保护', 'protect the environment'],
  ['discover', 'A2', '/dɪˈskʌvər/', '动词', '发现', 'discover a place'],
  ['compare', 'A2', '/kəmˈper/', '动词', '比较', 'compare two things'],
  ['suggest', 'A2', '/səˈdʒest/', '动词', '建议', 'suggest a plan'],
  ['achieve', 'A2', '/əˈtʃiːv/', '动词', '实现；达到', 'achieve a goal'],
  ['continue', 'A2', '/kənˈtɪnjuː/', '动词', '继续', 'continue working'],
  ['avoid', 'A2', '/əˈvɔɪd/', '动词', '避免', 'avoid a mistake'],
  ['include', 'A2', '/ɪnˈkluːd/', '动词', '包括', 'include breakfast'],
  ['depend', 'A2', '/dɪˈpend/', '动词', '依靠；取决于', 'depend on'],
  ['notice', 'A2', '/ˈnoʊtɪs/', '动词', '注意到', 'notice a change'],
  ['prefer', 'A2', '/prɪˈfɜːr/', '动词', '更喜欢', 'prefer tea to coffee'],
  ['provide', 'A2', '/prəˈvaɪd/', '动词', '提供', 'provide information'],
  ['receive', 'A2', '/rɪˈsiːv/', '动词', '收到', 'receive a message'],
  ['reduce', 'A2', '/rɪˈduːs/', '动词', '减少', 'reduce waste'],
  ['share', 'A2', '/ʃer/', '动词', '分享', 'share an idea'],
  ['solve', 'A2', '/sɑːlv/', '动词', '解决', 'solve a problem'],
  ['support', 'A2', '/səˈpɔːrt/', '动词', '支持', 'support a team'],
  ['travel', 'A2', '/ˈtrævəl/', '动词', '旅行', 'travel abroad'],
  ['useful', 'A2', '/ˈjuːsfəl/', '形容词', '有用的', 'useful advice'],
  ['possible', 'A2', '/ˈpɑːsəbəl/', '形容词', '可能的', 'as soon as possible'],
  ['experience', 'A2', '/ɪkˈspɪriəns/', '名词', '经历；经验', 'work experience'],
]

const LEGACY_WORDS = WORD_ROWS.map(([id, level, ipa, partOfSpeech, meaningZh, collocation], order) => withBookRefs({
  id, headword: id, level, ipa, partOfSpeech, meaningZh, collocation, category: '核心词汇', order,
  scenarioRefs: SCENARIO_REFS.get(id) || [],
}))

const EXPANSION_CONTENT = [...A1_EXPANSION, ...A2_EXPANSION, ...DEV_CONTENT]
export const WORDS = [...LEGACY_WORDS, ...EXPANSION_CONTENT.map((entry, index) => withBookRefs({ ...entry.word, order: LEGACY_WORDS.length + index }))]

const LESSON_ROWS = [
  ['water', '我每天早晨喝水。', 'I drink water every morning.', 'I:主语:我|drink:谓语:喝|water:宾语:水|every morning:时间状语:每天早晨'],
  ['morning', '我们每天早晨七点起床。', 'We get up at seven every morning.', 'We:主语:我们|get up:谓语:起床|at seven:时间状语:七点|every morning:时间状语:每天早晨'],
  ['family', '我的家人周日一起吃饭。', 'My family eats together on Sundays.', 'My family:主语:我的家人|eats:谓语:吃饭|together:方式状语:一起|on Sundays:时间状语:周日'],
  ['school', '孩子们步行去学校。', 'The children walk to school.', 'The children:主语:孩子们|walk:谓语:步行|to school:地点状语:去学校'],
  ['happy', '这个好消息让我很高兴。', 'The good news makes me happy.', 'The good news:主语:这个好消息|makes:谓语:使得|me:宾语:我|happy:宾语补足语:高兴'],
  ['book', '她睡前读一本书。', 'She reads a book before bed.', 'She:主语:她|reads:谓语:读|a book:宾语:一本书|before bed:时间状语:睡前'],
  ['friend', '我的朋友住在附近。', 'My friend lives nearby.', 'My friend:主语:我的朋友|lives:谓语:居住|nearby:地点状语:附近'],
  ['food', '这家店卖健康食品。', 'This shop sells healthy food.', 'This shop:主语:这家店|sells:谓语:卖|healthy food:宾语:健康食品'],
  ['house', '他们住在一所小房子里。', 'They live in a small house.', 'They:主语:他们|live:谓语:住|in a small house:地点状语:在一所小房子里'],
  ['walk', '晚饭后我们步行回家。', 'We walk home after dinner.', 'We:主语:我们|walk:谓语:步行|home:地点状语:回家|after dinner:时间状语:晚饭后'],
  ['music', '我工作时听音乐。', 'I listen to music while I work.', 'I:主语:我|listen to:谓语:听|music:宾语:音乐|while I work:时间状语:工作时'],
  ['clean', '请在客人到来前打扫房间。', 'Please clean the room before the guests arrive.', 'Please clean:谓语:请打扫|the room:宾语:房间|before the guests arrive:时间状语:客人到来前'],
  ['help', '你能帮我搬这个箱子吗？', 'Can you help me move this box?', 'Can you help:谓语:你能帮助吗|me:宾语:我|move this box:宾语补足语:搬这个箱子'],
  ['small', '她随身带着一个小包。', 'She carries a small bag with her.', 'She:主语:她|carries:谓语:带着|a small bag:宾语:一个小包|with her:伴随状语:随身'],
  ['buy', '我要在市场买些水果。', 'I will buy some fruit at the market.', 'I:主语:我|will buy:谓语:要买|some fruit:宾语:一些水果|at the market:地点状语:在市场'],
  ['weather', '今天的天气很适合散步。', 'The weather is perfect for a walk today.', 'The weather:主语:天气|is:系动词:是|perfect:表语:很适合|for a walk today:补充说明:今天散步'],
  ['tired', '长途旅行后他很累。', 'He feels tired after the long trip.', 'He:主语:他|feels:系动词:感到|tired:表语:疲倦|after the long trip:时间状语:长途旅行后'],
  ['answer', '请用完整的句子回答问题。', 'Please answer the question in a full sentence.', 'Please answer:谓语:请回答|the question:宾语:问题|in a full sentence:方式状语:用完整句子'],
  ['open', '请打开窗户让新鲜空气进来。', 'Please open the window for some fresh air.', 'Please open:谓语:请打开|the window:宾语:窗户|for some fresh air:目的状语:为了新鲜空气'],
  ['visit', '我们计划周六参观博物馆。', 'We plan to visit the museum on Saturday.', 'We:主语:我们|plan to visit:谓语:计划参观|the museum:宾语:博物馆|on Saturday:时间状语:周六'],
  ['start', '会议九点准时开始。', 'The meeting starts at nine sharp.', 'The meeting:主语:会议|starts:谓语:开始|at nine sharp:时间状语:九点整'],
  ['finish', '我必须今晚完成作业。', 'I must finish my homework tonight.', 'I:主语:我|must finish:谓语:必须完成|my homework:宾语:我的作业|tonight:时间状语:今晚'],
  ['carry', '这个袋子太重了，我拿不动。', 'This bag is too heavy to carry.', 'This bag:主语:这个袋子|is:系动词:是|too heavy:表语:太重|to carry:结果补语:无法携带'],
  ['wait', '我们在车站等公交车。', 'We wait for the bus at the station.', 'We:主语:我们|wait for:谓语:等待|the bus:宾语:公交车|at the station:地点状语:在车站'],
  ['learn', '她每天在线学习英语。', 'She learns English online every day.', 'She:主语:她|learns:谓语:学习|English:宾语:英语|online every day:状语:每天在线'],
  ['speak', '请慢一点说。', 'Please speak a little more slowly.', 'Please speak:谓语:请说|a little more slowly:方式状语:慢一点'],
  ['write', '请把你的名字写在这里。', 'Please write your name here.', 'Please write:谓语:请写|your name:宾语:你的名字|here:地点状语:这里'],
  ['listen', '学生们认真听老师讲课。', 'The students listen carefully to the teacher.', 'The students:主语:学生们|listen:谓语:听|carefully:方式状语:认真地|to the teacher:对象:老师'],
  ['choose', '你可以选择任何你喜欢的颜色。', 'You can choose any color you like.', 'You:主语:你|can choose:谓语:可以选择|any color:宾语:任何颜色|you like:定语从句:你喜欢的'],
  ['remember', '记得离开前关灯。', 'Remember to turn off the light before you leave.', 'Remember:谓语:记得|to turn off the light:宾语:关灯|before you leave:时间状语:离开前'],
  ['improve', '每天练习会提高你的英语。', 'Daily practice will improve your English.', 'Daily practice:主语:每天练习|will improve:谓语:会提高|your English:宾语:你的英语'],
  ['journey', '这段漫长的旅程花了六个小时。', 'The long journey took six hours.', 'The long journey:主语:漫长的旅程|took:谓语:花费|six hours:宾语:六个小时'],
  ['decide', '我们决定晚饭后散步。', 'We decided to take a walk after dinner.', 'We:主语:我们|decided:谓语:决定|to take a walk:宾语:去散步|after dinner:时间状语:晚饭后'],
  ['borrow', '我可以借你的雨伞吗？', 'Can I borrow your umbrella?', 'Can I borrow:谓语:我可以借吗|your umbrella:宾语:你的雨伞'],
  ['return', '请在周五前归还这本书。', 'Please return the book by Friday.', 'Please return:谓语:请归还|the book:宾语:这本书|by Friday:时间状语:周五前'],
  ['prepare', '我们需要为明天的会议做准备。', 'We need to prepare for tomorrow\'s meeting.', 'We:主语:我们|need to prepare:谓语:需要准备|for tomorrow\'s meeting:对象:明天的会议'],
  ['invite', '她邀请我参加她的生日聚会。', 'She invited me to her birthday party.', 'She:主语:她|invited:谓语:邀请|me:宾语:我|to her birthday party:补充说明:参加生日聚会'],
  ['explain', '老师清楚地解释了这条规则。', 'The teacher explained the rule clearly.', 'The teacher:主语:老师|explained:谓语:解释了|the rule:宾语:规则|clearly:方式状语:清楚地'],
  ['promise', '我保证会按时完成工作。', 'I promise to finish the work on time.', 'I:主语:我|promise:谓语:保证|to finish the work:宾语:完成工作|on time:时间状语:按时'],
  ['protect', '我们都应该保护环境。', 'We should all protect the environment.', 'We:主语:我们|should all protect:谓语:都应该保护|the environment:宾语:环境'],
  ['discover', '他们在森林里发现了一条小路。', 'They discovered a small path in the forest.', 'They:主语:他们|discovered:谓语:发现|a small path:宾语:一条小路|in the forest:地点状语:在森林里'],
  ['compare', '买之前先比较这两个价格。', 'Compare the two prices before you buy.', 'Compare:谓语:比较|the two prices:宾语:两个价格|before you buy:时间状语:购买之前'],
  ['suggest', '我建议坐火车去那里。', 'I suggest taking the train there.', 'I:主语:我|suggest:谓语:建议|taking the train:宾语:坐火车|there:地点状语:去那里'],
  ['achieve', '她努力实现自己的目标。', 'She works hard to achieve her goal.', 'She:主语:她|works hard:谓语:努力|to achieve her goal:目的状语:实现目标'],
  ['continue', '雨停后我们继续走路。', 'We continued walking after the rain stopped.', 'We:主语:我们|continued walking:谓语:继续走路|after the rain stopped:时间状语:雨停后'],
  ['avoid', '早点出发可以避开交通拥堵。', 'Leave early to avoid heavy traffic.', 'Leave:谓语:出发|early:时间状语:早点|to avoid heavy traffic:目的状语:避开拥堵'],
  ['include', '房价包括早餐。', 'The room price includes breakfast.', 'The room price:主语:房价|includes:谓语:包括|breakfast:宾语:早餐'],
  ['depend', '我们的计划取决于天气。', 'Our plan depends on the weather.', 'Our plan:主语:我们的计划|depends on:谓语:取决于|the weather:宾语:天气'],
  ['notice', '你注意到她的新发型了吗？', 'Did you notice her new hairstyle?', 'Did you notice:谓语:你注意到了吗|her new hairstyle:宾语:她的新发型'],
  ['prefer', '我更喜欢茶而不是咖啡。', 'I prefer tea to coffee.', 'I:主语:我|prefer:谓语:更喜欢|tea:宾语:茶|to coffee:比较对象:而不是咖啡'],
  ['provide', '酒店提供免费早餐。', 'The hotel provides free breakfast.', 'The hotel:主语:酒店|provides:谓语:提供|free breakfast:宾语:免费早餐'],
  ['receive', '我昨晚收到了你的消息。', 'I received your message last night.', 'I:主语:我|received:谓语:收到|your message:宾语:你的消息|last night:时间状语:昨晚'],
  ['reduce', '我们应该减少塑料垃圾。', 'We should reduce plastic waste.', 'We:主语:我们|should reduce:谓语:应该减少|plastic waste:宾语:塑料垃圾'],
  ['share', '她和团队分享了自己的想法。', 'She shared her idea with the team.', 'She:主语:她|shared:谓语:分享|her idea:宾语:她的想法|with the team:对象:和团队'],
  ['solve', '我们一起解决了这个问题。', 'We solved the problem together.', 'We:主语:我们|solved:谓语:解决|the problem:宾语:问题|together:方式状语:一起'],
  ['support', '我的家人一直支持我的选择。', 'My family always supports my choice.', 'My family:主语:我的家人|always supports:谓语:一直支持|my choice:宾语:我的选择'],
  ['travel', '她喜欢独自去国外旅行。', 'She likes to travel abroad alone.', 'She:主语:她|likes to travel:谓语:喜欢旅行|abroad:地点状语:去国外|alone:方式状语:独自'],
  ['useful', '老师给了我一些有用的建议。', 'The teacher gave me some useful advice.', 'The teacher:主语:老师|gave:谓语:给了|me:间接宾语:我|some useful advice:直接宾语:一些有用的建议'],
  ['possible', '请尽快回复。', 'Please reply as soon as possible.', 'Please reply:谓语:请回复|as soon as possible:时间状语:尽快'],
  ['experience', '这份工作给了她宝贵的经验。', 'The job gave her valuable experience.', 'The job:主语:这份工作|gave:谓语:给了|her:间接宾语:她|valuable experience:直接宾语:宝贵经验'],
]

const LEGACY_LESSONS = LESSON_ROWS.map(([target, promptZh, answerEn, chunkSource], index) => {
  const word = WORDS.find((item) => item.id === target)
  return {
    id: `lesson-${String(index + 1).padStart(2, '0')}`,
    target,
    level: word.level,
    promptZh,
    answerEn,
    chunks: chunkSource.split('|').map((chunk) => {
      const [text, role, zh] = chunk.split(':')
      return { text, role, zh }
    }),
  }
})

export const LESSONS = [...LEGACY_LESSONS, ...EXPANSION_CONTENT.map((entry) => entry.lesson)]

const CORE_ARTICLES = [
  {
    id: 'a1-morning', level: 'A1', title: 'A Quiet Morning', minutes: 3,
    summary: '跟随 Mia 开始简单而有规律的一天。',
    paragraphs: [
      'Mia gets up at seven every morning. She opens the window and drinks a glass of water.',
      'After breakfast, she walks to school with her friend. They listen to music on the way.',
    ],
    questions: [
      { text: 'What time does Mia get up?', choices: ['At six', 'At seven', 'At eight'], answer: 1 },
      { text: 'What does she drink?', choices: ['Water', 'Coffee', 'Milk'], answer: 0 },
      { text: 'How does she go to school?', choices: ['By bus', 'By bike', 'On foot'], answer: 2 },
    ],
  },
  {
    id: 'a1-family', level: 'A1', title: 'Sunday at Home', minutes: 3,
    summary: '一家人如何度过轻松的周日。',
    paragraphs: [
      'Leo lives in a small house with his family. On Sundays, everyone helps clean the rooms.',
      'His mother buys fresh food, and Leo finishes his homework before dinner. They feel happy together.',
    ],
    questions: [
      { text: 'Where does Leo live?', choices: ['In a small house', 'At school', 'In a hotel'], answer: 0 },
      { text: 'What does the family clean?', choices: ['The car', 'The rooms', 'The street'], answer: 1 },
      { text: 'When does Leo finish homework?', choices: ['Before dinner', 'After dinner', 'At school'], answer: 0 },
    ],
  },
  {
    id: 'a1-museum', level: 'A1', title: 'A Museum Visit', minutes: 4,
    summary: '一次周末博物馆之行。',
    paragraphs: [
      'Nora and her friend visit a museum on Saturday. They carry a small bag with water and food.',
      'The visit starts at ten and finishes at noon. Nora writes notes so she can remember the day.',
    ],
    questions: [
      { text: 'When do they visit?', choices: ['Friday', 'Saturday', 'Sunday'], answer: 1 },
      { text: 'What is in the bag?', choices: ['Books only', 'Water and food', 'A computer'], answer: 1 },
      { text: 'Why does Nora write notes?', choices: ['To remember', 'To answer a test', 'To buy food'], answer: 0 },
    ],
  },
  {
    id: 'a2-trip', level: 'A2', title: 'Preparing for a Journey', minutes: 4,
    summary: '旅行前的准备与选择。',
    paragraphs: [
      'Sam decided to travel by train because he prefers a quiet journey. He compared prices and borrowed a guidebook from a friend.',
      'The guidebook provided useful information about the city. Sam promised to return it as soon as possible.',
    ],
    questions: [
      { text: 'Why did Sam choose the train?', choices: ['It was free', 'He prefers a quiet journey', 'His friend asked him'], answer: 1 },
      { text: 'What did he borrow?', choices: ['A guidebook', 'A phone', 'A bag'], answer: 0 },
      { text: 'What did the guidebook provide?', choices: ['Food', 'Tickets', 'Useful information'], answer: 2 },
    ],
  },
  {
    id: 'a2-community', level: 'A2', title: 'A Cleaner Neighborhood', minutes: 5,
    summary: '邻里共同解决环境问题。',
    paragraphs: [
      'Our community noticed too much plastic waste in the park. We invited neighbors to share ideas and suggest a plan.',
      'Together, we solved the problem by adding recycling boxes. The project helped reduce waste and protect the environment.',
    ],
    questions: [
      { text: 'What did the community notice?', choices: ['Plastic waste', 'Heavy traffic', 'A new path'], answer: 0 },
      { text: 'What did neighbors share?', choices: ['Breakfast', 'Ideas', 'Books'], answer: 1 },
      { text: 'What was the result?', choices: ['More waste', 'Fewer visitors', 'Less waste'], answer: 2 },
    ],
  },
  {
    id: 'a2-goal', level: 'A2', title: 'Small Steps, Real Progress', minutes: 5,
    summary: '通过持续练习实现学习目标。',
    paragraphs: [
      'Lena wanted to improve her English, so she prepared a simple daily plan. The plan included reading, writing, and speaking practice.',
      'She continued even when progress felt slow. After three months, she achieved her goal and received a certificate.',
    ],
    questions: [
      { text: 'What did Lena want to improve?', choices: ['Her English', 'Her cooking', 'Her travel plan'], answer: 0 },
      { text: 'What did her plan include?', choices: ['Only reading', 'Reading, writing, and speaking', 'Only speaking'], answer: 1 },
      { text: 'What did she receive?', choices: ['A certificate', 'A guidebook', 'A message'], answer: 0 },
    ],
  },
]

const LEGACY_ARTICLE_SCENARIOS = {
  'a1-morning': 'daily-home-routine',
  'a1-family': 'daily-personal-family',
  'a1-museum': 'daily-learning',
  'a2-trip': 'expression-travel-logistics',
  'a2-community': 'expression-environment-community',
  'a2-goal': 'expression-education-growth',
  'dev-code-review': 'developer-git-review',
  'dev-production-incident': 'developer-debug-incidents',
  'dev-release-pipeline': 'developer-release-change',
  'dev-sprint-planning': 'developer-product-project',
  'dev-database-backup': 'developer-data',
  'dev-remote-team': 'developer-docs-remote',
}

export const ARTICLES = [...CORE_ARTICLES, ...DEV_ARTICLES]
  .map((article) => ({ ...article, scenarioId: LEGACY_ARTICLE_SCENARIOS[article.id] }))
  .concat(SCENARIO_ARTICLES)
  .map((article) => ({
    ...article,
    bookRefs: article.bookRefs || (article.level === 'DEV' ? ['developer'] : ['cet4', 'cet6', 'ielts']),
  }))

export const getWord = (id) => WORDS.find((word) => word.id === id)
export const getLesson = (id) => LESSONS.find((lesson) => lesson.id === id)
export const getScenario = (id) => SCENARIOS.find((scenario) => scenario.id === id)
export const getVocabularyBook = (id) => VOCABULARY_BOOKS[id] || VOCABULARY_BOOKS.cet4
export const wordInBook = (word, bookId) => word.bookRefs.some((ref) => ref.bookId === getVocabularyBook(bookId).id)
export const articleInBook = (article, bookId) => article.bookRefs.includes(getVocabularyBook(bookId).id)
export const getWordsForBook = (bookId) => WORDS.filter((word) => wordInBook(word, bookId))
export const getLessonsForBook = (bookId) => {
  const wordIds = new Set(getWordsForBook(bookId).map((word) => word.id))
  return LESSONS.filter((lesson) => wordIds.has(lesson.target))
}
export const getArticlesForBook = (bookId) => ARTICLES.filter((article) => articleInBook(article, bookId))
export const getScenariosForBook = (bookId) => {
  const book = getVocabularyBook(bookId)
  return SCENARIOS.filter((scenario) => book.scenarioGoals.includes(scenario.goal))
}
export { SCENARIOS }
