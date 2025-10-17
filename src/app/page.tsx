'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { 
  Brain, 
  Zap, 
  Target, 
  BookOpen, 
  Trophy, 
  Heart,
  Star,
  Clock,
  MessageCircle,
  TrendingUp,
  Sparkles,
  User,
  Plus,
  LogOut
} from 'lucide-react'
import { userApi, practiceApi, practiceLogApi, interventionApi, reflectionApi, seedApi } from '@/lib/api'
import PowerPoseTimer from '@/components/tools/PowerPoseTimer'
import ActionTimer from '@/components/tools/ActionTimer'
import ImperfectionExercises from '@/components/tools/ImperfectionExercises'
import PerfectionismTest from '@/components/assessment/PerfectionismTest'
import EnhancedReflection from '@/components/reflection/EnhancedReflection'

interface User {
  id: string
  email: string
  name: string
  perfectionismTypes: string
  totalEnergy: number
  level: string
  badges: string
  currentStreak: number
  lastActiveDate?: string
}

interface Practice {
  id: string
  title: string
  description: string
  category: string
  difficulty: string
  rewardPoints: number
  instructions?: string
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [practices, setPractices] = useState<Practice[]>([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [showIntervention, setShowIntervention] = useState(false)
  const [selectedInterventionType, setSelectedInterventionType] = useState('')
  const [showReflectionDialog, setShowReflectionDialog] = useState(false)
  const [reflectionContent, setReflectionContent] = useState('')
  const [completedPracticeId, setCompletedPracticeId] = useState('')
  const [selectedTool, setSelectedTool] = useState<'powerpose' | 'actiontimer' | 'exercises' | null>(null)
  const [showTest, setShowTest] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [showDeepIntervention, setShowDeepIntervention] = useState(false)
  const [interventionInsight, setInterventionInsight] = useState('')

  // 纠结类型选项
  const dilemmaTypes = [
    { id: 'identity', name: '认同需求', icon: Heart, color: 'text-red-500' },
    { id: 'action', name: '行动顾虑', icon: Target, color: 'text-blue-500' },
    { id: 'expectation', name: '过高期待', icon: Star, color: 'text-yellow-500' },
    { id: 'mistake', name: '过失担忧', icon: MessageCircle, color: 'text-orange-500' },
    { id: 'rumination', name: '纠结不放', icon: Clock, color: 'text-purple-500' }
  ]

  // 基础干预文案库
  const getBasicInterventionContent = (type: string): { title: string; content: string } => {
    const contents: Record<string, { title: string; content: string }[]> = {
      identity: [
        {
          title: "🎭 认同的真相",
          content: "你真正需要认同的人，只有你自己。别人的看法像天气，你无法控制，但可以选择不带伞出门。"
        },
        {
          title: "💫 真实的力量",
          content: "那些因你的不完美而离开的人，从未真正走进你的生命。敢于做不讨人喜欢的自己，才是最高级的自由。"
        },
        {
          title: "🌱 自我价值的根源",
          content: "你的价值不需要外界的认证。就像太阳不需要别人说它很亮，它本来就很亮。"
        },
        {
          title: "🔥 认同的解药",
          content: "停止寻求认同，开始自我认同。当你不再需要别人证明时，你就获得了真正的力量。"
        }
      ],
      action: [
        {
          title: "🚀 行动的魔力",
          content: "行动不会消除恐惧，但会让恐惧变得渺小。每一步都是对完美主义的反抗。"
        },
        {
          title: "⚡ 2分钟法则",
          content: "如果一件事2分钟内能开始，就立即开始。完美主义最怕的就是'已经开始'。"
        },
        {
          title: "🌊 行动如水",
          content: "流动的水永远不会腐臭。行动中的你，永远比停滞的你更有力量。"
        },
        {
          title: "🎯 完成的力量",
          content: "60分的完成胜过100分的空想。完成本身就是对完美主义最大的讽刺。"
        }
      ],
      expectation: [
        {
          title: "📉 期待的陷阱",
          content: "过高的期待是行动的麻醉剂。降低期待不是认输，而是为了更好地前进。"
        },
        {
          title: "🌱 渐进的力量",
          content: "伟大不是一蹴而就的，而是由无数个'足够好'累积而成的。"
        },
        {
          title: "🎪 完美的幻觉",
          content: "完美是一个永远无法到达的地狱。为什么不选择在'足够好'的天堂里生活？"
        },
        {
          title: "🔄 现在的礼物",
          content: "你为了未来的完美，正在摧毁现在的可能。活在当下，接受不完美。"
        }
      ],
      mistake: [
        {
          title: "🌱 错误的养分",
          content: "每个错误都是成长的种子。没有种子，怎么可能有收获？"
        },
        {
          title: "🎯 错误的导航",
          content: "错误不是失败的证明，而是成功的路标。它在告诉你：正确的方向在别处。"
        },
        {
          title: "💪 容错的力量",
          content: "真正的强大不是从不犯错，而是犯错后依然敢继续前行。"
        },
        {
          title: "🔬 实验的精神",
          content: "把生活当作实验，每个错误都是宝贵的数据。科学家从不害怕实验失败。"
        }
      ],
      rumination: [
        {
          title: "🌀 纠结的漩涡",
          content: "过度思考是在精神原地踏步。停下来，哪怕走错一步，也比原地不动强。"
        },
        {
          title: "⏰ 思考的保质期",
          content: "给思考设置一个期限。时间到了，必须做出决定。世界不会因为你的完美思考而停止转动。"
        },
        {
          title: "🎲 决定的勇气",
          content: "抛硬币不是懒惰，而是打破纠结的智慧。行动后的修正比想象中的完美更有价值。"
        },
        {
          title: "🌪️ 内耗的终结",
          content: "纠结是完美主义最爱的游戏。拒绝游戏，选择行动，就是胜利。"
        }
      ]
    }
    
    const typeContents = contents[type] || contents.identity
    return typeContents[Math.floor(Math.random() * typeContents.length)]
  }
  // 深度干预洞察内容库
  const getInterventionInsight = (type: string): string => {
    const insights: Record<string, string[]> = {
      identity: [
        "💡 **想通了：别人的看法其实与你无关**\n\n你寻求认同的本质，是害怕不被接纳。但真相是：真正接纳你的人，不会因为你不够完美而离开；而那些只在你完美时才赞美的人，他们的认同毫无价值。\n\n**不完美主义智慧：**\n• 你不需要向任何人证明自己的价值\n• 真正的连接源于真实，而非完美\n• 敢于展示不完美，才是最高级的自信\n\n今天，试着做一个'不讨人喜欢'的决定，看看天会不会塌下来。",
        
        "🎭 **顿悟：认同游戏的本质**\n\n你玩的是一个必输的游戏：为了得到所有人的认同，最终失去了自己。但人生不是选举，你不需要全票通过。\n\n**《如何成为不完美主义者》核心洞见：**\n• 认同需求是完美主义的燃料\n• 你越是追求认同，越容易失去自我\n• 真正的自由来自'我不需要你喜欢我'\n\n**今日实验：**\n故意在社交媒体发一个不完美的内容，观察其实没人那么在意。",
        
        "🌟 **深度觉醒：你才是自己价值的定义者**\n\n认同需求的根源，是你把评判自己的权力交给了别人。但你是谁、你值多少，这个问题只有你能回答。\n\n**不完美主义者的宣言：**\n• 我的价值不需要外界的认证\n• 我的缺点也是我的一部分\n• 我宁愿被讨厌的真实，也不愿被喜欢的虚假\n\n**今日练习：**\n列出3个你为了认同而改变的行为，选择一个恢复原状。",
        
        "🔥 **想通了：认同的悖论**\n\n你越努力寻求认同，越得不到真正的认同。因为人们被真实吸引，而不是被完美打动。\n\n**深刻洞见：**\n• 完美让人距离感，真实让人亲近感\n• 你的不完美正是你独特的魅力\n• 寻求认同让你变得平庸\n\n**行动挑战：**\n今天对一个人说'不'，体验不讨好别人的自由。",
        
        "💫 **觉醒：认同的幻觉**\n\n你以为得到认同就会快乐，但即使得到了，你也会开始担心失去它。这是一个永无止境的循环。\n\n**《如何成为不完美主义者》智慧：**\n• 认同是短暂的，自我接纳是永恒的\n• 外界的认同像风，来了又去\n• 内心的平静不需要外界条件\n\n**今日修行：**\n做一件完全为了自己，而不是为了获得认同的事。",
        
        "🎯 **突破：认同的解药**\n\n解药不是得到更多认同，而是不再需要认同。当你真正接纳自己时，全世界的认同都变得无关紧要。\n\n**核心理念：**\n• 自我认同是所有认同的基础\n• 你不需要向任何人解释自己\n• 真正的强大是内心的平静\n\n**今日行动：**\n对自己说：'我足够好，我不需要任何人的证明。'"
      ],
      action: [
        "💡 **想通了：行动的恐惧比行动本身更可怕**\n\n你害怕的不是行动本身，而是行动后可能面对的评判。但当你真正行动时，会发现那些担忧都是纸老虎。\n\n**不完美主义智慧：**\n• 行动是焦虑的解药\n• 完成比完美更有力量\n• 每一个小行动都在削弱完美主义的控制\n\n今天，用2分钟法则：如果一件事2分钟内能开始，就立即开始。",
        
        "🚀 **顿悟：行动的本质是探索**\n\n你把行动看作是'最终表现'，所以害怕不完美。但行动其实是'数据收集'——通过行动了解什么有效、什么需要调整。\n\n**《如何成为不完美主义者》精髓：**\n• 行动不是为了证明什么，而是为了学习什么\n• 错误是导航系统，告诉你正确的方向\n• 行动越多，完美主义的声音越小\n\n**今日实验：**\n选择一件拖延的事，只做5分钟，观察内心的变化。",
        
        "⚡ **觉醒：行动的复利效应**\n\n你以为需要完美的计划和时机，但行动的力量在于复利效应。每天1%的进步，一年后是37倍的成长。\n\n**深刻洞见：**\n• 完美主义让你等待，行动让你积累\n• 小行动胜过大计划\n• 行动创造动力，不行动创造 inertia\n\n**今日挑战：**\n选择一个目标，今天只做最小的一步，但必须做。",
        
        "🌊 **想通了：行动如流水**\n\n流动的水永远不会腐臭。行动中的你，永远比停滞的你更有力量。完美主义想要的是静止的完美，但生命在于流动。\n\n**核心理念：**\n• 行动是生命的本质\n• 停滞是完美的幻觉\n• 动态的不完美胜过静态的完美\n\n**今日练习：**\n做一件'不完美但有用'的事，感受流动的力量。",
        
        "🎯 **突破：行动的勇气**\n\n勇气不是没有恐惧，而是带着恐惧依然行动。你不需要等恐惧消失，你只需要带着恐惧迈出第一步。\n\n**《如何成为不完美主义者》智慧：**\n• 恐惧和行动可以共存\n• 等待勇气不如创造勇气\n• 行动本身就会产生勇气\n\n**今日行动：**\n做一件你害怕但应该做的事，记录恐惧的变化。",
        
        "🔥 **顿悟：行动的自由**\n\n你以为完美主义让你追求卓越，实际上它让你成为奴隶。而行动，哪怕是不完美的行动，也是自由的开始。\n\n**深刻洞见：**\n• 完美是牢笼，行动是钥匙\n• 不完美的行动胜过完美的想象\n• 行动打破完美主义的魔咒\n\n**今日实验：**\n故意做一件不完美的事，体验自由的感觉。"
      ],
      expectation: [
        "💡 **想通了：完美是进步的敌人**\n\n你设定的高标准看似是追求卓越，实则是自我破坏。因为'要么完美要么不开始'的结果，往往是什么都不做。\n\n**不完美主义智慧：**\n• 优秀是渐进的，不是突变的\n• 60分比0分强无限倍\n• 进步的秘诀是持续的小步前进\n\n今天，把目标降到'可笑'的程度，然后轻松完成它。",
        
        "🎯 **顿悟：期待是未来的枷锁**\n\n你对未来的完美期待，正在绑架现在的行动力。但未来是由现在的每一个不完美行动构建的。\n\n**《如何成为不完美主义者》核心洞见：**\n• 过高的期待=行动的瘫痪\n• 最好的期待是'我会尽力学习'\n• 接受现状，才能改变现状\n\n**今日练习：**\n把一个宏大目标分解成今天就能完成的最小步骤。",
        
        "📉 **觉醒：期待的陷阱**\n\n你以为高期待能激励你，实际上它在惩罚你。每次达不到期待，你都会更加确信自己不够好。\n\n**深刻洞见：**\n• 期待不是动力，而是压力\n• 完美主义用期待制造失败\n• 降低期待不是放弃，而是智慧\n\n**今日挑战：**\n把期待值降到50%，观察行动力的变化。",
        
        "🌱 **想通了：渐进的力量**\n\n你想要一夜之间的蜕变，但真正的成长像树一样，需要时间，需要经历风雨，需要不完美的过程。\n\n**核心理念：**\n• 伟大是由无数个'足够好'组成的\n• 过程比结果更重要\n• 成长是马拉松，不是冲刺\n\n**今日练习：**\n为你的目标设定一个'足够好'的标准，然后开始行动。",
        
        "🎪 **顿悟：完美的幻觉**\n\n完美是一个永远无法到达的地狱。为什么不选择在'足够好'的天堂里生活？完美主义卖给你一个不存在的未来。\n\n**《如何成为不完美主义者》智慧：**\n• 完美是拖延的借口\n• 足够好就是新的完美\n• 现在的不完美胜过未来的完美\n\n**今日实验：**\n做一件'足够好'就行的事，抵制完美的诱惑。",
        
        "🔄 **突破：期待的重置**\n\n最好的期待不是对结果的期待，而是对过程的期待。期待自己会学习，会成长，会从错误中恢复。\n\n**深刻洞见：**\n• 过程导向比结果导向更健康\n• 期待学习胜过期待完美\n• 成长性思维战胜固定思维\n\n**今日行动：**\n重写你的期待：从'我必须完美'到'我会学习'。"
      ],
      mistake: [
        "💡 **想通了：错误是成长的门票**\n\n你害怕犯错，是因为把错误看作失败的证明。但错误其实是成功的必经之路——每个错误都在告诉你什么方法行不通。\n\n**不完美主义智慧：**\n• 错误是数据，不是判决\n• 避免错误的最好方法是多犯错\n• 每个错误都在缩短与成功的距离\n\n今天，故意犯一个'无伤大雅'的错误，体验世界末日并没有到来。",
        
        "🌱 **顿悟：完美主义的错误悖论**\n\n你越想避免错误，越容易在关键时刻出错。因为紧张和压力会让你表现失常。而放松接受可能犯错时，你反而表现更好。\n\n**《如何成为不完美主义者》深刻洞见：**\n• 错误恐惧比错误本身破坏力更大\n• 完美主义让你错过学习机会\n• 真正的自信来自容错能力\n\n**今日实验：**\n做一件可能出错的事，对自己说：'错了就错了，天不会塌下来。'",
        
        "🎯 **觉醒：错误的导航系统**\n\n错误不是失败的标志，而是路标。它在告诉你：'此路不通，请走他路'。每个错误都让你离正确的道路更近一步。\n\n**核心理念：**\n• 错误是成功的必要条件\n• 没有错误就没有进步\n• 错误是学习的加速器\n\n**今日练习：**\n回顾过去的错误，找出它们教会了你什么。",
        
        "🔬 **想通了：实验的精神**\n\n科学家从不害怕实验失败，因为每次失败都提供了宝贵的数据。把生活当作实验，每个错误都是数据点。\n\n**深刻洞见：**\n• 实验精神让你免于恐惧\n• 数据比评判更有价值\n• 每个错误都在优化你的方法\n\n**今日挑战：**\n用'实验'的心态做一件事，专注于收集数据而非完美结果。",
        
        "💪 **顿悟：容错的力量**\n\n真正的强大不是从不犯错，而是拥有快速恢复的能力。容错能力比完美能力更稀有、更有价值。\n\n**《如何成为不完美主义者》智慧：**\n• 恢复力比完美力更重要\n• 错误恢复能力是核心竞争力\n• 从错误中站起来才是真正的强大\n\n**今日行动：**\n制定一个'错误恢复计划'，知道如果出错了该怎么办。",
        
        "🌈 **突破：错误的礼物**\n\n每个错误都包装成问题的样子，但里面是成长的礼物。拆开包装，你会发现意想不到的收获。\n\n**深刻洞见：**\n• 错误是伪装的机会\n• 每个错误都隐藏着智慧\n• 最珍贵的成长往往来自错误\n\n**今日实验：**\n找一个最近的错误，问自己：'这个错误给了我什么礼物？'"
      ],
      rumination: [
        "💡 **想通了：纠结是能量的黑洞**\n\n你反复思考同一个问题，以为能找到完美答案。但其实你只是在原地打转，消耗宝贵的心理能量。\n\n**不完美主义智慧：**\n• 纠结不等于思考，是精神内耗\n• 决定的质量不取决于思考的时间\n• 行动是纠结的最好解药\n\n今天，给纠结设置一个计时器：5分钟后必须做出决定，不管结果如何。",
        
        "🌀 **顿悟：过度思考的陷阱**\n\n你以为反复思考能控制结果，但其实你只是在想象各种灾难场景。现实往往比你想象的简单得多。\n\n**《如何成为不完美主义者》关键洞察：**\n• 纠结是完美主义的最爱\n• 大部分担忧永远不会发生\n• 行动后的现实反馈比想象更可靠\n\n**今日练习：**\n选择一个纠结已久的问题，用抛硬币的方式决定，然后立即行动。",
        
        "⏰ **觉醒：思考的保质期**\n\n思考就像食物，有保质期。过度的思考不仅不会产生更好的结果，反而会'变质'成焦虑和恐惧。\n\n**核心理念：**\n• 及时思考比过度思考更有价值\n• 思考的边际收益递减\n• 行动时机比完美思考更重要\n\n**今日挑战：**\n给重要决定设置30分钟思考期限，时间到必须行动。",
        
        "🎲 **想通了：决定的勇气**\n\n你想要一个绝对正确的决定，但这样的决定不存在。生活是一个概率游戏，不是数学题。\n\n**深刻洞见：**\n• 没有完美决定，只有当下最佳\n• 决定能力比正确决定更重要\n• 行动修正比空想更有效\n\n**今日实验：**\n做一个'足够好'的决定，然后专注让它成功。",
        
        "🌪️ **顿悟：内耗的终结**\n\n纠结是完美主义最爱的游戏，因为你永远在思考，永远不需要行动，永远不会失败。但也永远不会成功。\n\n**《如何成为不完美主义者》智慧：**\n• 纠结是安全的牢笼\n• 行动是风险的自由\n• 选择行动就是选择胜利\n\n**今日行动：**\n识别一个你正在纠结的问题，现在就做一个决定。",
        
        "🔥 **突破：行动的优先权**\n\n完美主义让你相信'想清楚才能做对'，但真相是'做起来才能想清楚'。行动会带来思考无法获得的洞察。\n\n**深刻洞见：**\n• 行动产生认知，不是认知产生行动\n• 做中学比学中做更有效\n• 实践是检验思考的唯一标准\n\n**今日练习：**\n先行动，后思考，体验实践带来的新认知。"
      ]
    }
    
    const typeInsights = insights[type] || []
    return typeInsights[Math.floor(Math.random() * typeInsights.length)] || "💡 每一次不完美的尝试，都是对完美主义的胜利。"
  }

  // 初始化数据
  useEffect(() => {
    initializeData()
  }, [])

  const initializeData = async () => {
    try {
      // 初始化种子数据
      await seedApi.init()
      
      // 尝试从localStorage获取用户邮箱
      const savedEmail = localStorage.getItem('userEmail')
      if (savedEmail) {
        setEmail(savedEmail)
        await loadUserData(savedEmail)
      }
      
      // 加载练习数据
      const practicesData = await practiceApi.getAll()
      setPractices(practicesData.practices)
      
      setLoading(false)
    } catch (error) {
      console.error('初始化数据失败:', error)
      setLoading(false)
    }
  }

  const loadUserData = async (userEmail: string) => {
    try {
      const userData = await userApi.getOrCreate(userEmail)
      setUser(userData.user)
      
      // 如果用户是首次登录（没有完美主义类型测试结果），显示测试
      if (!userData.user.perfectionismTypes) {
        setShowTest(true)
      }
    } catch (error) {
      console.error('加载用户数据失败:', error)
    }
  }

  const handleTestComplete = async (result: any) => {
    setTestResult(result)
    setShowTest(false)
    
    // 更新用户的完美主义类型
    if (user) {
      try {
        await userApi.update(user.email, {
          perfectionismTypes: result.type
        })
        setUser(prev => prev ? { ...prev, perfectionismTypes: result.type } : null)
      } catch (error) {
        console.error('更新用户类型失败:', error)
      }
    }
  }

  const handleLogin = async () => {
    if (!email) return
    
    try {
      localStorage.setItem('userEmail', email)
      await loadUserData(email)
    } catch (error) {
      console.error('登录失败:', error)
    }
  }

  const handleIntervention = async (type: string) => {
    if (!user) return
    
    setSelectedInterventionType(type)
    setShowIntervention(true)
    
    // 生成深度干预洞察
    const insight = getInterventionInsight(type)
    setInterventionInsight(insight)
    
    try {
      await interventionApi.create({
        userId: user.id,
        type,
        action: '寻求帮助',
        description: `用户遇到了${type}类型的纠结`
      })
    } catch (error) {
      console.error('记录干预失败:', error)
    }
  }

  const handleInterventionAction = async (action: string) => {
    if (!user) return
    
    try {
      await interventionApi.create({
        userId: user.id,
        type: selectedInterventionType,
        action,
        description: `用户在${selectedInterventionType}纠结中选择了${action}`
      })

      if (action === '想通了') {
        // 显示深度干预内容
        setShowDeepIntervention(true)
      } else if (action === '做了') {
        // 更新用户能量值
        setUser(prev => prev ? { ...prev, totalEnergy: prev.totalEnergy + 5 } : null)
        setShowIntervention(false)
        setSelectedInterventionType('')
        setInterventionInsight('')
      } else if (action === '放弃') {
        setShowIntervention(false)
        setSelectedInterventionType('')
        setInterventionInsight('')
      }
    } catch (error) {
      console.error('记录干预行动失败:', error)
    }
  }

  const handleDeepInterventionClose = () => {
    setShowDeepIntervention(false)
    setShowIntervention(false)
    setSelectedInterventionType('')
    setInterventionInsight('')
    
    // 给用户能量奖励，因为完成了深度思考
    setUser(prev => prev ? { ...prev, totalEnergy: prev.totalEnergy + 3 } : null)
  }

  const handleLogout = () => {
    // 清除本地存储
    localStorage.removeItem('userEmail')
    
    // 重置用户状态
    setUser(null)
    setEmail('')
    setShowTest(false)
    setTestResult(null)
    setShowIntervention(false)
    setSelectedInterventionType('')
    setShowReflectionDialog(false)
    setReflectionContent('')
    setCompletedPracticeId('')
    setSelectedTool(null)
    setShowDeepIntervention(false)
    setInterventionInsight('')
  }

  const handlePracticeComplete = async (practiceId: string) => {
    if (!user) return
    
    setCompletedPracticeId(practiceId)
    setShowReflectionDialog(true)
  }

  const handleReflectionSubmit = async () => {
    if (!user || !completedPracticeId) return
    
    try {
      // 提交练习记录
      await practiceLogApi.create({
        userId: user.id,
        practiceId: completedPracticeId,
        reflection: reflectionContent
      })

      // 获取练习信息以更新能量值
      const practice = practices.find(p => p.id === completedPracticeId)
      if (practice) {
        setUser(prev => prev ? { 
          ...prev, 
          totalEnergy: prev.totalEnergy + practice.rewardPoints 
        } : null)
      }

      // 重置状态
      setShowReflectionDialog(false)
      setReflectionContent('')
      setCompletedPracticeId('')
    } catch (error) {
      console.error('提交反思失败:', error)
    }
  }

  // 获取今日推荐练习（简单随机选择3个）
  const todayPractices = practices.slice(0, 3)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="w-12 h-12 text-indigo-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">正在加载不完美主义修炼系统...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              不完美主义修炼系统
            </CardTitle>
            <CardDescription>
              开始你的"完成先于完美"之旅
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">输入邮箱开始</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <Button 
              onClick={handleLogin} 
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
              disabled={!email}
            >
              开始突破之旅
            </Button>
            <p className="text-xs text-gray-500 text-center">
              我们将为您创建个人档案，记录您的成长轨迹
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // 如果用户需要完成测试
  if (showTest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
        <div className="max-w-4xl mx-auto py-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              不完美主义类型测试
            </h1>
            <p className="text-gray-600">
              了解你的完美主义倾向，获得个性化的突破建议
            </p>
          </div>
          
          <PerfectionismTest onComplete={handleTestComplete} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 顶部导航栏 */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                不完美主义修炼系统
              </h1>
            </div>
            
            {/* 用户状态卡片 */}
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-500" />
                      <span className="text-2xl font-bold text-gray-800">{user.totalEnergy}</span>
                    </div>
                    <p className="text-xs text-gray-500">能量值</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="text-center">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {user.level}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">等级</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="text-center">
                    <div className="flex items-center gap-1">
                      <Trophy className="w-4 h-4 text-orange-500" />
                      <span className="text-lg font-semibold text-gray-800">{user.currentStreak}</span>
                    </div>
                    <p className="text-xs text-gray-500">连续天数</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">{user.name}</span>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </header>

        {/* 主要内容区域 */}
        <Tabs defaultValue="intervention" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="intervention" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              即时干预
            </TabsTrigger>
            <TabsTrigger value="practice" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              叛逆训练
            </TabsTrigger>
            <TabsTrigger value="energy" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              能量系统
            </TabsTrigger>
            <TabsTrigger value="reflection" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              成长日记
            </TabsTrigger>
            <TabsTrigger value="tools" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              科学工具
            </TabsTrigger>
          </TabsList>

          {/* 即时干预中心 */}
          <TabsContent value="intervention" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-6 h-6 text-indigo-500" />
                  即时干预中心
                </CardTitle>
                <CardDescription>
                  在你产生纠结的当下，提供最精准、最快速的思维刹车和行动助推
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!showIntervention ? (
                  <div className="space-y-4">
                    <Alert className="bg-blue-50 border-blue-200">
                      <MessageCircle className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800">
                        你正在为什么事情纠结？选择最符合的类型，获得针对性帮助
                      </AlertDescription>
                    </Alert>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dilemmaTypes.map((type) => {
                        const IconComponent = type.icon
                        return (
                          <Button
                            key={type.id}
                            variant="outline"
                            className="h-20 flex flex-col gap-2 hover:bg-gray-50 transition-colors"
                            onClick={() => handleIntervention(type.id)}
                          >
                            <IconComponent className={`w-6 h-6 ${type.color}`} />
                            <span className="text-sm font-medium">{type.name}</span>
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                ) : !showDeepIntervention ? (
                  <div className="space-y-4">
                    {(() => {
                      const content = getBasicInterventionContent(selectedInterventionType)
                      return (
                        <Alert className="bg-green-50 border-green-200">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          <AlertDescription className="text-green-800">
                            <strong>{content.title}</strong><br />
                            {content.content}
                          </AlertDescription>
                        </Alert>
                      )
                    })()}
                    
                    <div className="grid grid-cols-1 gap-3">
                      <Button 
                        className="w-full bg-green-500 hover:bg-green-600"
                        onClick={() => handleInterventionAction('做了')}
                      >
                        我选1分 (做了)
                      </Button>
                      <Button 
                        className="w-full bg-blue-500 hover:bg-blue-600"
                        onClick={() => handleInterventionAction('想通了')}
                      >
                        💡 我先想通了 (深度洞察)
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleInterventionAction('放弃')}
                      >
                        我选0分 (放弃)
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Brain className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">深度干预洞察</h3>
                      <p className="text-gray-600">基于《如何成为不完美主义者》的核心理念</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
                      <div className="whitespace-pre-line text-gray-800 leading-relaxed">
                        {interventionInsight}
                      </div>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button 
                        className="flex-1 bg-green-500 hover:bg-green-600"
                        onClick={() => {
                          handleInterventionAction('做了')
                          handleDeepInterventionClose()
                        }}
                      >
                        现在我敢做了 (+5能量)
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={handleDeepInterventionClose}
                      >
                        我明白了 (+3能量)
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 叛逆训练营 */}
          <TabsContent value="practice" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-6 h-6 text-purple-500" />
                  叛逆训练营
                </CardTitle>
                <CardDescription>
                  通过主动、可控的"不完美"行为，系统性地脱敏，破除对评价、错误和混乱的恐惧
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">今日推荐练习</h3>
                  <div className="grid gap-4">
                    {todayPractices.map((practice) => (
                      <Card key={practice.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-800">{practice.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{practice.description}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary">{practice.category}</Badge>
                                <Badge variant="outline">{practice.difficulty}</Badge>
                                <span className="text-sm text-gray-500">+{practice.rewardPoints} 能量值</span>
                              </div>
                            </div>
                            <Button 
                              onClick={() => handlePracticeComplete(practice.id)}
                              className="ml-4"
                            >
                              完成练习
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 能量值系统 */}
          <TabsContent value="energy" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-500" />
                  能量值系统
                </CardTitle>
                <CardDescription>
                  将你的每一次"不完美"行动量化，提供持续、正向的激励
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* 能量值进度 */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">当前等级进度</span>
                      <span className="text-sm text-gray-500">{user.totalEnergy}/200</span>
                    </div>
                    <Progress value={(user.totalEnergy / 200) * 100} className="h-2" />
                    <p className="text-xs text-gray-500 mt-1">还需 {Math.max(0, 200 - user.totalEnergy)} 能量值升级到"破土级"</p>
                  </div>

                  {/* 成就统计 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="text-center">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-indigo-600">{user.totalEnergy}</div>
                        <p className="text-sm text-gray-500">总能量值</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-purple-600">{user.currentStreak}</div>
                        <p className="text-sm text-gray-500">连续天数</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-green-600">{user.badges ? user.badges.split(',').filter(b => b).length : 0}</div>
                        <p className="text-sm text-gray-500">获得徽章</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-orange-600">{user.level}</div>
                        <p className="text-sm text-gray-500">当前等级</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* 徽章展示 */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">我的徽章</h3>
                    <div className="flex gap-3">
                      {user.badges && user.badges.split(',').filter(b => b).length > 0 ? (
                        user.badges.split(',').filter(b => b).map((badge, index) => (
                          <Badge key={index} variant="secondary" className="bg-yellow-100 text-yellow-800 px-3 py-1">
                            🏆 {badge}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm">还没有获得徽章，继续努力！</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 成长日记 */}
          <TabsContent value="reflection" className="space-y-6">
            <EnhancedReflection userId={user.id} />
          </TabsContent>

          {/* 科学工具箱 */}
          <TabsContent value="tools" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500" />
                  科学工具箱
                </CardTitle>
                <CardDescription>
                  提供经过科学验证的"硬核"工具，作为行动的物理助推器
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedTool === null ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Card className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTool('powerpose')}>
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Heart className="w-6 h-6 text-red-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">自信姿势训练</h3>
                        <p className="text-sm text-gray-600 mb-4">2分钟科学姿势，提升行动力激素</p>
                        <Button variant="outline" className="w-full">开始训练</Button>
                      </CardContent>
                    </Card>

                    <Card className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTool('actiontimer')}>
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Clock className="w-6 h-6 text-blue-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">行动计时器</h3>
                        <p className="text-sm text-gray-600 mb-4">5秒决策，10分钟行动，强制启动</p>
                        <Button variant="outline" className="w-full">启动计时器</Button>
                      </CardContent>
                    </Card>

                    <Card className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTool('exercises')}>
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Brain className="w-6 h-6 text-purple-500" />
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">不完美实践练习</h3>
                        <p className="text-sm text-gray-600 mb-4">8种系统化练习，战胜完美主义</p>
                        <Button variant="outline" className="w-full">开始练习</Button>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {selectedTool === 'powerpose' ? '自信姿势训练' : 
                         selectedTool === 'actiontimer' ? '行动计时器' : '不完美实践练习'}
                      </h3>
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedTool(null)}
                      >
                        ← 返回工具选择
                      </Button>
                    </div>
                    
                    {selectedTool === 'powerpose' ? <PowerPoseTimer /> : 
                     selectedTool === 'actiontimer' ? <ActionTimer /> : 
                     <ImperfectionExercises />}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 反思对话框 */}
        <Dialog open={showReflectionDialog} onOpenChange={setShowReflectionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>记录你的感受</DialogTitle>
              <DialogDescription>
                完成练习后，花30秒记录下你的真实感受，这将成为你成长的见证
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                placeholder="完成后的真实感受是？（如：其实没人注意/感觉很轻松/有点刺激）"
                value={reflectionContent}
                onChange={(e) => setReflectionContent(e.target.value)}
                rows={4}
              />
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowReflectionDialog(false)}
                  className="flex-1"
                >
                  跳过
                </Button>
                <Button 
                  onClick={handleReflectionSubmit}
                  className="flex-1 bg-green-500 hover:bg-green-600"
                >
                  提交反思
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}