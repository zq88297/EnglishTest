const CAPABILITIES = ['entity', 'action', 'description', 'interaction', 'problem']

const matrix = (words) => Object.fromEntries(CAPABILITIES.map((capability, index) => [capability, [words[index]]]))

const scenario = (id, goal, level, name, title, core, extended) => ({
  id, goal, level, name, title,
  tiers: { core: matrix(core), extended: matrix(extended) },
})

export const SCENARIO_SEEDS = [
  scenario('daily-personal-family', 'daily', 'A1', '个人与家庭', 'People in My Family', ['family', 'love', 'happy', 'tell', 'help'], ['parent', 'live', 'kind', 'meet', 'ask']),
  scenario('daily-home-routine', 'daily', 'A1', '居家与日程', 'A Day at Home', ['room', 'clean', 'ready', 'bring', 'change'], ['kitchen', 'cook', 'busy', 'show', 'finish']),
  scenario('daily-food-dining', 'daily', 'A1', '餐饮', 'Lunch with Friends', ['food', 'eat', 'hungry', 'give', 'choose'], ['restaurant', 'drink', 'good', 'ask', 'wait']),
  scenario('daily-shopping-money', 'daily', 'A1', '购物与金钱', 'At the Market', ['money', 'buy', 'different', 'pay', 'find'], ['price', 'choose', 'poor', 'ask', 'lose']),
  scenario('daily-directions-transport', 'daily', 'A1', '出行与问路', 'Finding the Station', ['map', 'go', 'short', 'tell', 'find'], ['station', 'turn', 'long', 'ask', 'stop']),
  scenario('daily-time-weather', 'daily', 'A1', '时间与天气', 'Plans for a Rainy Day', ['weather', 'wait', 'cold', 'tell', 'change'], ['morning', 'start', 'hot', 'call', 'stay']),
  scenario('daily-learning', 'daily', 'A1', '学习', 'Learning after School', ['school', 'study', 'easy', 'ask', 'remember'], ['book', 'read', 'hard', 'tell', 'try']),
  scenario('daily-basic-work', 'daily', 'A1', '基础工作', 'A Busy Morning at Work', ['office', 'work', 'busy', 'call', 'finish'], ['room', 'start', 'ready', 'send', 'help']),
  scenario('daily-health-body', 'daily', 'A1', '健康与身体', 'Rest and Feel Better', ['body', 'sleep', 'sick', 'tell', 'help'], ['doctor', 'walk', 'tired', 'call', 'stop']),
  scenario('daily-social-communication', 'daily', 'A1', '社交沟通', 'Meeting a New Friend', ['friend', 'meet', 'kind', 'speak', 'help'], ['party', 'listen', 'happy', 'tell', 'ask']),
  scenario('daily-travel-stay', 'daily', 'A1', '旅行与住宿', 'A Place to Stay', ['house', 'stay', 'ready', 'ask', 'find'], ['map', 'arrive', 'safe', 'call', 'wait']),
  scenario('daily-public-services', 'daily', 'A1', '公共服务', 'A Visit to the Bank', ['bank', 'wait', 'important', 'call', 'pay'], ['hospital', 'go', 'busy', 'ask', 'help']),
  scenario('daily-safety-help', 'daily', 'A1', '安全与求助', 'Getting Help Quickly', ['hospital', 'stop', 'safe', 'call', 'help'], ['phone', 'run', 'slow', 'tell', 'find']),
  scenario('daily-digital-life', 'daily', 'A1', '数字生活', 'Using a Phone', ['phone', 'use', 'slow', 'send', 'remember'], ['computer', 'write', 'easy', 'show', 'change']),

  scenario('expression-work-meetings', 'expression', 'A2', '职场会议', 'A Productive Meeting', ['discussion', 'discuss', 'clear', 'respond', 'solve'], ['report', 'prepare', 'professional', 'explain', 'decide']),
  scenario('expression-travel-logistics', 'expression', 'A2', '旅行物流', 'Changing a Travel Plan', ['transportation', 'arrange', 'available', 'contact', 'avoid'], ['passenger', 'deliver', 'direct', 'communicate', 'cancel']),
  scenario('expression-housing-repair', 'expression', 'A2', '住房维修', 'Repairing an Apartment', ['equipment', 'repair', 'serious', 'contact', 'handle'], ['damage', 'check', 'necessary', 'explain', 'replace']),
  scenario('expression-medical-booking', 'expression', 'A2', '医疗预约', 'Making a Medical Appointment', ['physical', 'treat', 'available', 'contact', 'prevent'], ['equipment', 'prepare', 'careful', 'describe', 'worry']),
  scenario('expression-banking-finance', 'expression', 'A2', '银行财务', 'Checking a Bank Account', ['account', 'earn', 'responsible', 'communicate', 'prevent'], ['balance', 'save', 'exact', 'explain', 'report']),
  scenario('expression-public-affairs', 'expression', 'A2', '公共办事', 'Applying for a Service', ['government', 'apply', 'public', 'reply', 'require'], ['law', 'complete', 'general', 'contact', 'correct']),
  scenario('expression-relationships-emotions', 'expression', 'A2', '关系与情绪', 'An Honest Conversation', ['relationship', 'express', 'honest', 'communicate', 'apologize'], ['emotion', 'understand', 'personal', 'respond', 'trust']),
  scenario('expression-media-technology', 'expression', 'A2', '媒体科技', 'Reading News Online', ['technology', 'create', 'modern', 'share', 'identify'], ['article', 'update', 'popular', 'mention', 'check']),
  scenario('expression-education-growth', 'expression', 'A2', '教育发展', 'Building a New Skill', ['education', 'practice', 'independent', 'explain', 'improve'], ['skill', 'develop', 'effective', 'encourage', 'correct']),
  scenario('expression-planning-decisions', 'expression', 'A2', '计划决策', 'Choosing the Best Plan', ['decision', 'consider', 'practical', 'suggest', 'avoid'], ['option', 'compare', 'possible', 'discuss', 'adapt']),
  scenario('expression-complaints-resolution', 'expression', 'A2', '投诉解决', 'Resolving a Service Problem', ['report', 'handle', 'wrong', 'explain', 'replace'], ['damage', 'respond', 'serious', 'apologize', 'solve']),
  scenario('expression-culture-social', 'expression', 'A2', '文化社交', 'Joining a Local Celebration', ['culture', 'celebrate', 'friendly', 'invite', 'understand'], ['tradition', 'join', 'social', 'communicate', 'adapt']),
  scenario('expression-environment-community', 'expression', 'A2', '环境社区', 'Improving the Neighborhood', ['community', 'reduce', 'local', 'contribute', 'protect'], ['nature', 'organize', 'responsible', 'encourage', 'prevent']),
  scenario('expression-customer-negotiation', 'expression', 'A2', '客户协商', 'Reaching an Agreement', ['business', 'offer', 'professional', 'communicate', 'deal'], ['agreement', 'consider', 'clear', 'respond', 'solve']),

  scenario('developer-architecture', 'developer', 'DEV', '基础架构', 'Choosing a Simple Architecture', ['architecture', 'refactor', 'stable', 'review', 'debug'], ['component', 'fix', 'scalable', 'comment', 'rollback']),
  scenario('developer-language-toolchain', 'developer', 'DEV', '语言与工具链', 'Working with the Toolchain', ['compiler', 'compile', 'binary', 'document', 'fix'], ['runtime', 'test', 'compatible', 'review', 'rollback']),
  scenario('developer-frontend', 'developer', 'DEV', '前端开发', 'Improving a Web Interface', ['browser', 'rendering', 'responsive', 'review', 'debug'], ['component', 'build', 'accessible', 'feedback', 'fix']),
  scenario('developer-backend-api', 'developer', 'DEV', '后端与接口', 'Designing a Reliable API', ['api', 'integrate', 'secure', 'response', 'retry'], ['endpoint', 'test', 'scalable', 'document', 'timeout']),
  scenario('developer-mobile', 'developer', 'DEV', '移动端开发', 'Testing a Mobile Screen', ['mobile', 'install', 'responsive', 'notification', 'crash'], ['device', 'test', 'offline', 'feedback', 'rotation']),
  scenario('developer-data', 'developer', 'DEV', '数据与数据库', 'Maintaining Reliable Data', ['database', 'query', 'consistent', 'comment', 'restore'], ['schema', 'migrate', 'duplicate', 'review', 'backup']),
  scenario('developer-git-review', 'developer', 'DEV', 'Git 与评审', 'Reviewing a Pull Request', ['repository', 'commit', 'focused', 'review', 'conflict'], ['branch', 'merge', 'stable', 'comment', 'revert']),
  scenario('developer-docs-remote', 'developer', 'DEV', '文档与远程协作', 'Working across Time Zones', ['documentation', 'document', 'asynchronous', 'handoff', 'clarify'], ['workspace', 'synchronize', 'remote', 'summary', 'misunderstanding']),
  scenario('developer-testing', 'developer', 'DEV', '测试', 'Writing a Focused Test', ['test', 'inspect', 'expected', 'comment', 'failure'], ['coverage', 'mock', 'reliable', 'review', 'defect']),
  scenario('developer-debug-incidents', 'developer', 'DEV', '排错与事故', 'Responding to an Incident', ['incident', 'debug', 'critical', 'alert', 'fix'], ['log', 'trace', 'unexpected', 'message', 'rollback']),
  scenario('developer-devops-cloud', 'developer', 'DEV', 'DevOps 与云', 'Operating a Cloud Service', ['cloud', 'deploy', 'scalable', 'monitor', 'scale'], ['container', 'automate', 'stable', 'alert', 'recover']),
  scenario('developer-release-change', 'developer', 'DEV', '发布与变更', 'Rolling Out a Release', ['release', 'deploy', 'compatible', 'alert', 'rollback'], ['rollout', 'versioning', 'gradual', 'document', 'hotfix']),
  scenario('developer-security', 'developer', 'DEV', '安全', 'Fixing a Security Risk', ['security', 'audit', 'secure', 'alert', 'patch'], ['vulnerability', 'encrypt', 'critical', 'review', 'risk']),
  scenario('developer-performance', 'developer', 'DEV', '性能与可靠性', 'Finding a Performance Bottleneck', ['performance', 'optimize', 'efficient', 'monitor', 'bottleneck'], ['latency', 'benchmark', 'reliable', 'log', 'timeout']),
  scenario('developer-product-project', 'developer', 'DEV', '产品与项目', 'Planning the Next Sprint', ['feature', 'estimate', 'critical', 'feedback', 'delay'], ['sprint', 'plan', 'defined', 'meeting', 'risk']),
  scenario('developer-ai-assistance', 'developer', 'DEV', 'AI 辅助开发', 'Using an AI Coding Assistant', ['assistant', 'prompt', 'accurate', 'review', 'hallucination'], ['context', 'evaluate', 'reliable', 'document', 'guardrail']),
]

export const SCENARIO_CAPABILITIES = CAPABILITIES
