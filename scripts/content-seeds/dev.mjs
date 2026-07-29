const rows = (source, partOfSpeech, category) => source.trim().split(/\n+/).map((line) => {
  const [id, meaningZh, display] = line.trim().split('=')
  return { id, headword: display || id, meaningZh, partOfSpeech, category }
})

export const DEV_GROUPS = [
  { category: '编程基础与架构', items: [
    ...rows(`
code=代码
program=程序
software=软件
hardware=硬件
function=函数
variable=变量
constant=常量
object=对象
class=类
method=方法
module=模块
package=包
library=库
framework=框架
interface=接口
algorithm=算法
syntax=语法
logic=逻辑
command=命令
parameter=参数
argument=实参
property=属性
attribute=特性
operator=运算符
expression=表达式
statement=语句
loop=循环
condition=条件
pattern=模式
architecture=架构
component=组件
dependency=依赖
abstraction=抽象
instance=实例
reference=引用
pointer=指针
memory=内存
process=进程
thread=线程
event=事件
callback=回调
runtime=运行时
compiler=编译器
interpreter=解释器
terminal=终端`, '名词', '编程基础与架构'),
  ] },
  { category: '前端开发', items: [
    ...rows(`
frontend=前端
browser=浏览器
webpage=网页
website=网站
layout=布局
style=样式
stylesheet=样式表
markup=标记语言
html=超文本标记语言=HTML
css=层叠样式表=CSS
javascript=JavaScript=JavaScript
typescript=TypeScript=TypeScript
element=元素
document=文档
viewport=视口
pixel=像素
color=颜色
font=字体
icon=图标
button=按钮
form=表单
input=输入框
modal=模态框
menu=菜单
navigation=导航
animation=动画
accessibility=无障碍能力
interaction=交互
rendering=渲染
canvas=画布
template=模板
selector=选择器
theme=主题
route=路由`, '名词', '前端开发'),
    ...rows(`responsive=响应式的`, '形容词', '前端开发'),
  ] },
  { category: '后端与接口', items: [
    ...rows(`
backend=后端
server=服务器
client=客户端
request=请求
response=响应
endpoint=端点
api=应用程序接口=API
protocol=协议
network=网络
socket=套接字
connection=连接
service=服务
microservice=微服务
middleware=中间件
controller=控制器
handler=处理器
gateway=网关
proxy=代理
header=请求头
payload=载荷
token=令牌
session=会话
cookie=Cookie=Cookie
authentication=身份认证
authorization=授权
permission=权限
credential=凭证
encryption=加密
certificate=证书
domain=域名
address=地址
port=端口
queue=队列
message=消息
cache=缓存
timeout=超时
retry=重试
status=状态
webhook=网络钩子=Webhook
integration=集成`, '名词', '后端与接口'),
  ] },
  { category: '数据与数据库', items: [
    ...rows(`
data=数据
database=数据库
query=查询
table=数据表
column=列
row=行
field=字段
record=记录
schema=模式
model=模型
entity=实体
relation=关系
index=索引
key=键
value=值
storage=存储
transaction=事务
migration=迁移
backup=备份
restore=恢复
replication=复制
cluster=集群
dataset=数据集
format=格式
json=JSON 数据=JSON
xml=XML 数据=XML
sql=结构化查询语言=SQL
filter=过滤器
sort=排序
search=搜索
pagination=分页
aggregate=聚合
validation=验证
constraint=约束
duplicate=重复项`, '名词', '数据与数据库'),
  ] },
  { category: 'Git 与团队协作', items: [
    ...rows(`
repository=代码仓库
branch=分支
commit=提交
merge=合并
conflict=冲突
version=版本
remote=远程仓库
origin=源仓库
clone=克隆
fork=派生仓库
push=推送
pull=拉取
diff=差异
patch=补丁
tag=标签
stash=暂存
history=历史记录
author=作者
reviewer=审查者
review=代码审查
approval=批准
comment=评论
teammate=队友
collaboration=协作
ownership=所有权
contribution=贡献
workflow=工作流
changelog=变更日志
revision=修订版本
checkout=检出`, '名词', 'Git 与团队协作'),
  ] },
  { category: '测试日志与排错', items: [
    ...rows(`
bug=程序缺陷
error=错误
failure=失败
defect=缺陷
issue=问题
assertion=断言
expectation=预期
result=结果
behavior=行为
case=测试用例
coverage=覆盖率
unit=单元
mock=模拟对象
stub=测试桩
fixture=测试夹具
benchmark=基准测试
trace=跟踪信息
log=日志
warning=警告
exception=异常
crash=崩溃
stack=调用栈
reproduction=复现
diagnosis=诊断
cause=根因
symptom=症状
monitor=监控器
alert=告警
incident=事故
resolution=解决结果
quality=质量`, '名词', '测试日志与排错'),
    ...rows(`
debug=调试
fix=修复
test=测试
inspect=检查`, '动词', '测试日志与排错'),
  ] },
  { category: 'DevOps 云服务与发布', items: [
    ...rows(`
build=构建
release=发布版本
environment=环境
production=生产环境
staging=预发布环境
development=开发环境
pipeline=流水线
automation=自动化
container=容器
image=镜像
registry=镜像仓库
cloud=云服务
region=区域
zone=可用区
host=主机
machine=机器
resource=资源
cpu=中央处理器=CPU
disk=磁盘
bandwidth=带宽
traffic=流量
load=负载
scale=规模
node=节点
worker=工作节点
job=作业
task=任务
schedule=调度
configuration=配置
setting=设置
secret=密钥
flag=功能标记
script=脚本
artifact=构建产物
binary=二进制文件
startup=启动
shutdown=关闭
health=健康状态
availability=可用性
rollback=回滚`, '名词', 'DevOps 云服务与发布'),
  ] },
  { category: '安全与性能', items: [
    ...rows(`
security=安全
privacy=隐私
attack=攻击
threat=威胁
risk=风险
vulnerability=漏洞
exploit=漏洞利用
firewall=防火墙
password=密码
identity=身份
access=访问权限
audit=审计
latency=延迟
performance=性能
speed=速度
efficiency=效率
optimization=优化
bottleneck=瓶颈
capacity=容量`, '名词', '安全与性能'),
    ...rows(`secure=安全可靠的`, '形容词', '安全与性能'),
  ] },
  { category: '产品敏捷与项目沟通', items: [
    ...rows(`
feature=功能
requirement=需求
ticket=任务单
sprint=迭代
deadline=截止日期
project=项目
product=产品
user=用户
customer=客户
manager=经理
designer=设计师
meeting=会议
plan=计划
priority=优先级
estimate=估算
progress=进展
feedback=反馈
roadmap=路线图
goal=目标
delivery=交付`, '名词', '产品敏捷与项目沟通'),
  ] },
]

// Scenario-driven additions are intentionally not count-limited. Each token is
// useful on its own; multi-word terms belong in collocations and articles.
export const DEV_SCENARIO_ADDITIONS = [
  ...rows(`
mobile=移动端
device=设备
screen=屏幕
gesture=手势
notification=通知
emulator=模拟器
platform=平台
offline=离线状态
installation=安装
rotation=屏幕旋转`, '名词', '移动端开发'),
  ...rows(`
documentation=文档
specification=规范
diagram=图表
tutorial=教程
workspace=工作区
timezone=时区
handoff=工作交接
agenda=议程
summary=摘要
guideline=指南`, '名词', '文档与远程协作'),
  ...rows(`
deployment=部署
versioning=版本管理
compatibility=兼容性
deprecation=弃用
rollout=逐步发布
canary=金丝雀发布
milestone=里程碑
hotfix=紧急修复`, '名词', '发布与变更'),
  ...rows(`
deploy=部署
synchronize=同步
refactor=重构
compile=编译
integrate=集成
install=安装
migrate=迁移
revert=还原
clarify=澄清
automate=自动化
recover=恢复
encrypt=加密
optimize=优化
evaluate=评估`, '动词', '开发流程动作'),
  ...rows(`
stable=稳定的
compatible=兼容的
accessible=无障碍可用的
scalable=可扩展的
consistent=一致的
focused=聚焦的
asynchronous=异步的
expected=预期的
reliable=可靠的
critical=关键的
unexpected=意外的
gradual=渐进的
efficient=高效的
defined=定义清晰的
accurate=准确的`, '形容词', '开发质量描述'),
  ...rows(`
misunderstanding=误解
delay=延迟`, '名词', '协作问题处理'),
  ...rows(`
prompt=提示词
inference=推理
embedding=嵌入向量
vector=向量
agent=智能体
assistant=助手
context=上下文
hallucination=幻觉
evaluation=评估
training=训练
completion=补全
guardrail=安全护栏`, '名词', 'AI 辅助开发'),
]
