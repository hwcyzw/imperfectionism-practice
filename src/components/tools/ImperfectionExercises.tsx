'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Dices, 
  Sparkles, 
  CheckCircle2,
  XCircle,
  AlertCircle,
  Lightbulb,
  TrendingUp
} from 'lucide-react'

interface Exercise {
  id: string
  name: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  steps: string[]
  whyItWorks: string
  tips: string[]
}

const exercises: Exercise[] = [
  {
    id: 'binary-thinking-breaker',
    name: '二进制思维破解器',
    description: '打破"要么完美要么失败"的思维陷阱，学会欣赏中间地带',
    category: '认知重构',
    difficulty: 'medium',
    steps: [
      '想一个你最近评价为"失败"的事情',
      '在0-100的刻度上标出它的实际完成度',
      '列出3个它做得还不错的方面',
      '给自己一个更准确的评价，而不是"失败"',
      '记录下来：原来"失败"也有价值'
    ],
    whyItWorks: '完美主义者习惯用"完美/失败"的二元思维评价一切。这个练习帮助你看到灰度地带，认识到大部分事情都在50-80分之间，这才是正常且有价值的。',
    tips: [
      '用数字打分比用"好/坏"评价更客观',
      '记住：60分的完成胜过100分的空想',
      '每次二元思维出现时，问自己："真的只有这两个极端吗？"'
    ]
  },
  {
    id: 'deliberate-mistake',
    name: '故意犯错练习',
    description: '主动制造小错误，降低对犯错的恐惧敏感度',
    category: '脱敏训练',
    difficulty: 'hard',
    steps: [
      '选择一个低风险场景（如发朋友圈、写邮件）',
      '故意留下一个无伤大雅的小错误',
      '观察别人的反应（或没反应）',
      '记录下自己的预期焦虑 vs 实际后果',
      '反思：世界真的崩塌了吗？'
    ],
    whyItWorks: '完美主义者过度恐惧犯错，导致行动瘫痪。通过主动、可控地犯错，你会发现大部分错误的后果远没有想象中严重。这是一种"暴露疗法"。',
    tips: [
      '从最小的错误开始（如邮件里的错别字）',
      '不要告诉别人你故意犯错，观察自然反应',
      '记录每次练习：预期恐惧 vs 实际结果',
      '逐步升级难度，但始终确保安全'
    ]
  },
  {
    id: 'good-enough-generator',
    name: '"足够好"生成器',
    description: '为不同任务设定"足够好"的标准，而不是"完美"标准',
    category: '标准调整',
    difficulty: 'easy',
    steps: [
      '列出今天需要完成的3个任务',
      '为每个任务定义"完美"标准（100分）',
      '为每个任务定义"足够好"标准（60-70分）',
      '只按照"足够好"标准完成任务',
      '完成后对比：节省了多少时间和精力？'
    ],
    whyItWorks: '完美主义让你在不重要的事情上浪费过多资源。学会区分"必须完美"和"足够好就行"的任务，是高效生活的关键。',
    tips: [
      '问自己：1年后，这件事的完美度重要吗？',
      '80%的结果来自20%的努力',
      '把节省的时间用在真正重要的事情上',
      '足够好 ≠ 马虎，而是明智的资源分配'
    ]
  },
  {
    id: 'imperfect-showcase',
    name: '不完美展示挑战',
    description: '主动展示不完美的作品，打破对他人评价的恐惧',
    category: '社交脱敏',
    difficulty: 'hard',
    steps: [
      '选择一个不完美但有价值的作品',
      '不加修饰地分享给他人（朋友/同事/社交媒体）',
      '主动说明：这还不完美，但我先分享了',
      '观察反馈：是批评还是鼓励？',
      '记录：预期羞耻感 vs 实际反应'
    ],
    whyItWorks: '完美主义者不敢展示"未完成"的作品，错失了宝贵的反馈和进步机会。这个练习帮你发现：人们更欣赏你的勇气，而不是完美。',
    tips: [
      '从信任的朋友开始练习',
      '明确说明"这是草稿/半成品"',
      '专注收集反馈，而非寻求认同',
      '记住：展示不完美也是一种专业素养'
    ]
  },
  {
    id: 'time-boxing',
    name: '时间盒强制完成',
    description: '设定固定时间，到点必须交付，无论完成度',
    category: '行动强化',
    difficulty: 'medium',
    steps: [
      '选择一个拖延已久的任务',
      '设定一个合理但有挑战的截止时间',
      '开始计时，全力以赴',
      '时间到了，无论完成度如何，立即停止',
      '交付当前版本，不做额外修改'
    ],
    whyItWorks: '完美主义者习惯"再改一点"，导致永远不满意。时间盒强制你接受"当前最佳版本"，打破完美主义的拖延循环。',
    tips: [
      '把时间设定得比预期少20%',
      '到点必须停，哪怕还有明显问题',
      '记录：强制交付 vs 无限完善的差异',
      '通常"不完美版本"也能得到好反馈'
    ]
  },
  {
    id: 'reverse-perfectionism',
    name: '反向完美主义',
    description: '故意追求"完美的不完美"，用幽默对抗完美主义',
    category: '心态调整',
    difficulty: 'easy',
    steps: [
      '选择一个日常任务',
      '故意做得"刚好够用但明显不完美"',
      '观察这个"不完美"是否真的影响了结果',
      '记录下自己的感受变化',
      '练习说："这就够了，我不需要更好"'
    ],
    whyItWorks: '通过反向操作，你会发现大部分时候"不完美"完全不影响实际效果。这打破了"必须完美才行"的信念。',
    tips: [
      '从低风险任务开始（如整理桌面）',
      '用轻松幽默的心态对待',
      '观察：不完美真的造成问题了吗？',
      '享受"够用就好"的自由感'
    ]
  },
  {
    id: 'progress-over-perfection',
    name: '进步日志',
    description: '记录进步而非完美，培养成长型思维',
    category: '思维转变',
    difficulty: 'easy',
    steps: [
      '每天结束时，写下今天做的3件事',
      '不评判质量，只记录"我做了"',
      '每周回顾：我完成了多少件事？',
      '对比：行动数量 vs 完美度的关系',
      '庆祝行动本身，而不是结果'
    ],
    whyItWorks: '完美主义让你关注"做得多好"，而忽视"做了多少"。进步日志帮你转向行动导向，看到量变带来的质变。',
    tips: [
      '只记录行动，不评判结果',
      '用"我做了X"代替"我做得怎么样"',
      '每周回顾时，为自己的行动量鼓掌',
      '记住：完成比完美更重要'
    ]
  },
  {
    id: 'fear-setting',
    name: '恐惧清单',
    description: '明确写出最坏情况，发现恐惧往往被高估',
    category: '认知重构',
    difficulty: 'medium',
    steps: [
      '写出你正在拖延的一件事',
      '列出"如果不完美会发生什么"的所有恐惧',
      '为每个恐惧评估：实际发生概率（0-100%）',
      '写出"即使发生了，我能如何应对"',
      '发现：大部分恐惧都是幻觉'
    ],
    whyItWorks: '完美主义源于对负面后果的过度恐惧。通过明确写出并理性分析，你会发现：1)大部分坏结果不会发生 2)即使发生了也没那么可怕。',
    tips: [
      '诚实写出所有恐惧，不要压抑',
      '用数据和事实评估概率',
      '写出应对方案，增强掌控感',
      '定期回顾：恐惧实现了吗？'
    ]
  }
]

export default function ImperfectionExercises() {
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [completedExercises, setCompletedExercises] = useState<string[]>([])

  const toggleStep = (stepIndex: number) => {
    setCompletedSteps(prev =>
      prev.includes(stepIndex)
        ? prev.filter(i => i !== stepIndex)
        : [...prev, stepIndex]
    )
  }

  const completeExercise = () => {
    if (selectedExercise) {
      setCompletedExercises(prev => [...prev, selectedExercise.id])
      setCompletedSteps([])
      setSelectedExercise(null)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'hard': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '入门'
      case 'medium': return '进阶'
      case 'hard': return '挑战'
      default: return '未知'
    }
  }

  if (selectedExercise) {
    return (
      <div className="space-y-6">
        {/* 练习标题 */}
        <div className="text-center">
          <Badge className={getDifficultyColor(selectedExercise.difficulty)}>
            {getDifficultyText(selectedExercise.difficulty)} · {selectedExercise.category}
          </Badge>
          <h3 className="text-2xl font-bold text-gray-800 mt-2 mb-2">{selectedExercise.name}</h3>
          <p className="text-gray-600">{selectedExercise.description}</p>
        </div>

        {/* 练习步骤 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              练习步骤
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedExercise.steps.map((step, index) => (
                <div
                  key={index}
                  onClick={() => toggleStep(index)}
                  className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition-all ${
                    completedSteps.includes(index)
                      ? 'bg-green-50 border-2 border-green-200'
                      : 'bg-gray-50 border-2 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    completedSteps.includes(index)
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    {completedSteps.includes(index) ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <span className="text-sm font-medium">{index + 1}</span>
                    )}
                  </div>
                  <p className={`flex-1 ${
                    completedSteps.includes(index) ? 'font-medium text-gray-800' : 'text-gray-600'
                  }`}>
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 原理说明 */}
        <Alert className="bg-blue-50 border-blue-200">
          <Lightbulb className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong className="block mb-1">为什么有效？</strong>
            {selectedExercise.whyItWorks}
          </AlertDescription>
        </Alert>

        {/* 实用技巧 */}
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="text-lg text-yellow-800">💡 实用技巧</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {selectedExercise.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-yellow-800">
                  <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <div className="flex gap-3">
          <Button
            onClick={completeExercise}
            disabled={completedSteps.length < selectedExercise.steps.length}
            className="flex-1 bg-green-500 hover:bg-green-600"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            完成练习 ({completedSteps.length}/{selectedExercise.steps.length})
          </Button>
          <Button
            onClick={() => {
              setSelectedExercise(null)
              setCompletedSteps([])
            }}
            variant="outline"
          >
            返回列表
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">不完美主义实践练习</h3>
        <p className="text-gray-600">基于《如何成为不完美主义者》的核心理念，8种实用练习帮你战胜完美主义</p>
      </div>

      {/* 练习列表 */}
      <div className="grid gap-4">
        {exercises.map((exercise) => {
          const isCompleted = completedExercises.includes(exercise.id)
          
          return (
            <Card
              key={exercise.id}
              className={`border-2 hover:shadow-md transition-all cursor-pointer ${
                isCompleted ? 'border-green-200 bg-green-50' : 'border-gray-200'
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {isCompleted && (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      )}
                      <h4 className="font-semibold text-gray-800">{exercise.name}</h4>
                    </div>
                    <p className="text-gray-600 mb-3">{exercise.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-xs">
                        {exercise.category}
                      </Badge>
                      <Badge className={`text-xs ${getDifficultyColor(exercise.difficulty)}`}>
                        {getDifficultyText(exercise.difficulty)}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {exercise.steps.length} 个步骤
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={() => setSelectedExercise(exercise)}
                    variant={isCompleted ? "outline" : "default"}
                    className={isCompleted ? "ml-4" : "ml-4 bg-indigo-500 hover:bg-indigo-600"}
                  >
                    {isCompleted ? '再次练习' : '开始练习'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* 完成统计 */}
      {completedExercises.length > 0 && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-green-800 mb-1">练习进度</h4>
                <p className="text-green-600 text-sm">
                  已完成 {completedExercises.length} / {exercises.length} 个练习
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-green-600">
                  {Math.round((completedExercises.length / exercises.length) * 100)}%
                </div>
                <p className="text-xs text-green-600">完成度</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 使用建议 */}
      <Alert className="bg-indigo-50 border-indigo-200">
        <TrendingUp className="h-4 w-4 text-indigo-600" />
        <AlertDescription className="text-indigo-800">
          <strong className="block mb-2">💡 建议使用顺序</strong>
          <ol className="text-sm space-y-1 list-decimal list-inside">
            <li>先从<strong>入门</strong>级别练习开始，建立信心</li>
            <li>每天选择1-2个练习，持续实践</li>
            <li>记录每次练习的感受和发现</li>
            <li>逐步挑战<strong>进阶</strong>和<strong>挑战</strong>级别</li>
            <li>定期回顾：哪些练习对你最有效？</li>
          </ol>
        </AlertDescription>
      </Alert>
    </div>
  )
}
