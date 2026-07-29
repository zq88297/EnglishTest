# WordTrail 方案设计

> 创建时间: 2026-07-28

## 技术选择

- 零依赖原生 HTML、CSS 和 JavaScript ES Modules
- Hash 路由管理页面，Node.js 静态服务器用于本地开发
- `localStorage` 管理 `wordtrail:v1` 版本化状态
- 零依赖 Leitner 间隔表管理复习计划；依赖安装未获授权，因此不引入 `ts-fsrs`
- CSS 自定义属性实现主题与响应式布局
- Node.js 内置测试与 Python Playwright 负责验证

## 页面与数据流

- 首次设置后进入今日路线。
- 句子任务从当前学习目标映射级别的到期卡片、收藏生词和未学内容生成。
- 每个学习目标集中配置显示名称、内容级别和基础新词量；到期复习不占基础量，完成后继续学习按相同基础量追加一组。
- `SentenceTrainer` 只接收中文句意和输入框；标准答案保留在组件状态中，不在错误反馈 DOM 中渲染。
- 正确或查看答案后进入句子拆解视图，再写入间隔复习结果和当日活动。
- 评级规则为：首次正确 `Good`，重试后正确 `Hard`，查看答案 `Again`。
- 答案规范化仅处理大小写、首尾空格和末尾 `.?!`，不展开缩写、不调整内部词序或词形。

## 数据契约

- `Scenario`: id、goal、level、name、tiers.core/extended；每层包含 entity、action、description、interaction、problem 五类稳定词 ID 清单。
- `Word`: id、level (`A1 | A2 | DEV`)、headword、ipa、partOfSpeech、meaningZh、collocation、category、scenarioRefs。
- `VocabularyBook`: `cet4 | cet6 | ielts | developer`，包含名称、考试代码、参考规模、基础批次和可用场景组。
- `Word.bookRefs`: 词书引用数组，记录 `bookId` 与层级；重叠词不复制 Word、Lesson 或复习状态。
- `SentenceLesson`: id、wordId、promptZh、answerEn、translationZh、tokens、chunks。
- `SentenceToken`: text、ipa、partOfSpeech、meaningZh、role、isTarget。
- `Article`: id、level、title、paragraphs、questions、targetWordIds、scenarioId（旧文章可为空）。
- `LearningState`: settings.book、settings.scenarioFocus（按 book 保存，`all` 表示全部）、reviewCards、lessonProgress、articleProgress、activityDates、dailySnapshot。

## 词书与场景双维度

- 四级、六级、雅思和程序员英语是一级学习路线，决定每日候选课程、到期复习、统计和阅读范围。
- 四级参考 4500 词/每批 10 词，六级参考 5500 词/每批 8 词，雅思参考 8000 词/每批 6 词；程序员英语每批 6 词并按场景开放增长。
- 四级、六级和雅思共享当前 A1/A2 完整课程作为公共基础层；程序员英语引用 DEV 课程。
- 通用考试词书可选择日常基础和综合表达共 28 个场景，程序员英语可选择 16 个开发场景。
- 当前实际收录量与参考规模分开显示，不创建只有单词名称而没有练习内容的占位记录。

## 场景内容与索引

- `scripts/content-seeds/scenarios.mjs` 是 44 场景能力矩阵的事实来源；生成器读取所有矩阵词项的并集，不按总量截断。
- 旧 800 词保持原课程 ID；原来未使用及后续新增词使用 `lesson-{level}-{word-id}` 稳定 ID，新增或排序不会改变已有进度。
- 生成时建立词到场景的反向索引并写入 `scenarioRefs`；运行时导出 `SCENARIOS` 和 `getScenario`。
- 场景文章独立静态生成并带 `scenarioId`；原 12 篇文章原样保留。
- 文章点词先分词再用规范化 Token 查询 `Map`，保留标点并避免构建全词库正则。

## UI/UX

- 产品采用轻松游戏化的路线主题，但学习面板保持安静、清晰。
- 作答页以中文句意、单词总数、等宽单词槽、当前词输入框和低强调度的“查看答案”命令组成。
- 正确词锁定并以绿色下划线显示；未答词只显示等宽下划线，不显示字母数量。
- 未答槽位是可点击控件，当前槽使用黄色下划线；切换槽位时保存各槽尚未提交的输入。
- 回车提交当前词，错误状态改变当前槽边框、显示尝试次数，并仅通过 `transform` 播放短促抖动，不暴露正确词或差异。
- 查看答案是有后果的动作，点击后通过确认对话框说明本轮将标记为需要复习。
- 拆解页按意群分组并用稳定颜色标识主语、谓语、宾语、状语等角色；目标词额外使用强调底纹和标签。
- 移动端底部导航，桌面端侧边导航；不使用嵌套卡片。
- 首次设置、设置页与词库使用同一组四个词书入口；不再提供独立级别和数字词量控件。
- 词书卡片显示实际收录、参考规模与每日基础词量，今日路线显示实际生成的复习与新词数量。
- 词库和阅读库提供任务级场景筛选；词库显示当前实际收录量及场景进度，并以固定批次增量加载。
- 今日路线显示当前目标与重点场景；阅读推荐优先使用重点场景文章，重点场景耗尽后回退同目标内容。

## 降级与恢复

- Web Speech API 不可用时隐藏朗读动作并显示简短状态。
- 本地数据解析失败时保留错误提示并提供重置入口，不能白屏。
- 主题默认跟随系统，用户选择覆盖系统设置。

## 迁移与回滚

- 状态继续使用 `schemaVersion: 1`；新状态只保存 `settings.book`，基础词量和范围从词书配置派生。
- 加载旧 v1 状态时按 `goal` 或 `level` 映射词书：日常/A1→四级，综合/A2→六级，DEV→程序员英语；忽略旧 `dailyQuota`。
- 已存在的当天快照原样读取；用户主动切换词书时删除当天快照并按新词书重建，历史学习记录保留。
- 旧 `scenarioFocus` 从 goal 键映射到对应词书键；雅思默认继承综合表达重点或使用全部场景。
- 回滚旧版本时旧版本会使用自身默认 level/quota，复习与课程 ID 仍可读取；所有数据也可通过设置页重置。

## 内容扩容

- 保留旧 60 课的 `lesson-01` 至 `lesson-60` ID，新增内容使用分级稳定 ID，兼容已有本地记录。
- A1、A2、DEV 内容拆分为静态模块，由 `data.js` 汇总为原有公共导出。
- DEV 是独立级别，拥有独立每日任务、词库、复习与 6 篇技术阅读。
- `id` 是小写稳定键，`headword` 负责 API、HTML、SQL 等技术词的正确显示。

## 场景计划优先级

1. 当前目标全部到期复习。
2. 当前目标收藏但未学词。
3. 重点场景核心层未学词。
4. 重点场景扩展层未学词。
5. 当前目标其他未学词；重点场景耗尽后自动使用此回退。

切换重点场景只重选当天尚未完成的新词；已完成课程、复习卡、收藏、活动日期和文章成绩均不修改。
