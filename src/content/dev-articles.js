export const DEV_ARTICLES = [
  {
    id: 'dev-code-review', level: 'DEV', title: 'A Helpful Code Review', minutes: 5,
    summary: '一次清晰、友善并真正改善代码的评审。',
    paragraphs: [
      'Maya opens a pull request after she finishes a new feature. Her teammate checks the code, reads the test results, and leaves two clear comments.',
      'One comment points to a repeated function, so Maya moves the logic into a shared module. She updates the branch, and the reviewer gives approval before the merge.',
    ],
    questions: [
      { text: 'What does Maya open?', choices: ['A pull request', 'A database', 'A terminal'], answer: 0 },
      { text: 'What problem does the reviewer find?', choices: ['A slow server', 'A repeated function', 'A missing password'], answer: 1 },
      { text: 'What happens before the merge?', choices: ['The reviewer gives approval', 'The branch is deleted', 'The server crashes'], answer: 0 },
    ],
  },
  {
    id: 'dev-production-incident', level: 'DEV', title: 'Finding a Production Bug', minutes: 6,
    summary: '团队如何利用日志和监控定位线上故障。',
    paragraphs: [
      'An alert reports a high error rate on the production server. The team checks the dashboard and finds that one endpoint has started to fail.',
      'Leo reads the error log and traces the request through the service. A missing validation caused the bug, so he adds a fix and a regression test before deployment.',
    ],
    questions: [
      { text: 'What reports the problem?', choices: ['An alert', 'A customer meeting', 'A code comment'], answer: 0 },
      { text: 'Where does Leo trace the request?', choices: ['Through the service', 'Through the browser history', 'Through the roadmap'], answer: 0 },
      { text: 'What caused the bug?', choices: ['A missing validation', 'A merge conflict', 'A slow keyboard'], answer: 0 },
    ],
  },
  {
    id: 'dev-release-pipeline', level: 'DEV', title: 'A Safe Release Day', minutes: 6,
    summary: '从构建产物到生产部署的安全发布流程。',
    paragraphs: [
      'The release pipeline creates a build and runs every automated test. It then stores the artifact in a registry and deploys the new version to staging.',
      'After a final health check, the team sends a small amount of traffic to the new container. The metrics remain stable, so the deployment continues to production.',
    ],
    questions: [
      { text: 'Where is the artifact stored?', choices: ['In a registry', 'In a comment', 'In a ticket'], answer: 0 },
      { text: 'Where is the version deployed first?', choices: ['Staging', 'Production', 'A local document'], answer: 0 },
      { text: 'Why does deployment continue?', choices: ['The metrics remain stable', 'The deadline changes', 'The tests are removed'], answer: 0 },
    ],
  },
  {
    id: 'dev-sprint-planning', level: 'DEV', title: 'Planning the Next Sprint', minutes: 5,
    summary: '产品、设计和开发团队共同确定迭代优先级。',
    paragraphs: [
      'During sprint planning, the product manager explains the main requirement and shares customer feedback. The designer presents the latest interface for the feature.',
      'Developers estimate each ticket and discuss technical risk. The team chooses a realistic goal, updates the roadmap, and agrees on the delivery deadline.',
    ],
    questions: [
      { text: 'Who explains the requirement?', choices: ['The product manager', 'The database', 'The browser'], answer: 0 },
      { text: 'What do developers estimate?', choices: ['Each ticket', 'Each password', 'Each server port'], answer: 0 },
      { text: 'What does the team choose?', choices: ['A realistic goal', 'A new programming language', 'A larger office'], answer: 0 },
    ],
  },
  {
    id: 'dev-database-backup', level: 'DEV', title: 'Testing a Database Backup', minutes: 6,
    summary: '备份只有经过恢复验证后才真正可靠。',
    paragraphs: [
      'The database job creates a backup every night and stores it in another region. Encryption protects the data while replication keeps a recent copy available.',
      'Once a month, the team restores the backup to a test environment. They validate the schema, compare the record count, and document the recovery time.',
    ],
    questions: [
      { text: 'When is the backup created?', choices: ['Every night', 'Every hour', 'Every year'], answer: 0 },
      { text: 'Where does the team restore it?', choices: ['A test environment', 'The production table', 'A customer browser'], answer: 0 },
      { text: 'What count do they compare?', choices: ['The record count', 'The ticket count', 'The meeting count'], answer: 0 },
    ],
  },
  {
    id: 'dev-remote-team', level: 'DEV', title: 'Working Across Time Zones', minutes: 5,
    summary: '远程团队通过清晰记录和异步沟通保持协作。',
    paragraphs: [
      'The frontend and backend engineers work in different time zones. They write a short status update before they finish work and link every change to a ticket.',
      'A shared document records each decision, API example, and open issue. This workflow reduces unnecessary meetings and gives every teammate useful context.',
    ],
    questions: [
      { text: 'Where do the engineers work?', choices: ['In different time zones', 'In one classroom', 'On one server'], answer: 0 },
      { text: 'What is linked to a ticket?', choices: ['Every change', 'Every password', 'Every lunch'], answer: 0 },
      { text: 'What does the workflow reduce?', choices: ['Unnecessary meetings', 'Test coverage', 'Useful context'], answer: 0 },
    ],
  },
]
