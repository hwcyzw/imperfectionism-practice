'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  BookOpen, 
  Plus, 
  Heart, 
  Brain, 
  Target, 
  MessageCircle, 
  Clock,
  Star,
  TrendingUp,
  Lightbulb,
  Calendar,
  Search
} from 'lucide-react'
import { reflectionApi } from '@/lib/api'

interface Reflection {
  id: string
  content: string
  tags: string[]
  mood: string
  createdAt: string
}

interface Quote {
  id: string
  text: string
  author: string
  category: string
  mood: string
}

const moods = [
  { value: 'anxious', label: '焦虑', color: 'text-orange-500', bgColor: 'bg-orange-100' },
  { value: 'frustrated', label: '沮丧', color: 'text-red-500', bgColor: 'bg-red-100' },
  { value: 'neutral', label: '平静', color: 'text-gray-500', bgColor: 'bg-gray-100' },
  { value: 'hopeful', label: '充满希望', color: 'text-blue-500', bgColor: 'bg-blue-100' },
  { value: 'proud', label: '自豪', color: 'text-green-500', bgColor: 'bg-green-100' },
  { value: 'relieved', label: '释然', color: 'text-purple-500', bgColor: 'bg-purple-100' }
]

const quotes: Quote[] = [
  {
    id: '1',
    text: '完成比完美更重要。一个完成的项目胜过一个完美的想法。',
    author: '谢丽尔·桑德伯格',
    category: '行动',
    mood: 'hopeful'
  },
  {
    id: '2',
    text: '错误是数据，不是判决。它告诉你下次可以如何做得不同，而不是你有多糟糕。',
    author: '《如何成为不完美主义者》',
    category: '错误',
    mood: 'relieved'
  },
  {
    id: '3',
    text: '不要让完美成为优秀的敌人。',
    author: '伏尔泰',
    category: '标准',
    mood: 'neutral'
  },
  {
    id: '4',
    text: '勇气不是没有恐惧，而是判断出有些事情比恐惧更重要。',
    author: '纳尔逊·曼德拉',
    category: '勇气',
    mood: 'proud'
  },
  {
    id: '5',
    text: '进步比完美更重要。每天进步1%，一年后你会进步37倍。',
    author: '詹姆斯·克利尔',
    category: '进步',
    mood: 'hopeful'
  },
  {
    id: '6',
    text: '你不需要完美才能开始，你需要开始才能变得完美。',
    author: ' Zig Ziglar',
    category: '开始',
    mood: 'motivated'
  },
  {
    id: '7',
    text: '失败是成功之母——但前提是你从失败中学习。',
    author: '《如何成为不完美主义者》',
    category: '学习',
    mood: 'neutral'
  },
  {
    id: '8',
    text: '今天能做的事，不要拖到明天。拖延是完美主义最好的朋友。',
    author: '本杰明·富兰克林',
    category: '拖延',
    mood: 'frustrated'
  }
]

const tagSuggestions = [
  '认同需求', '行动顾虑', '过高期待', '过失担忧', '纠结不放',
  '二进制思维', '5秒法则', '自信姿势', '微习惯', '叛逆练习',
  '工作', '社交', '学习', '健康', '情绪管理'
]

export default function EnhancedReflection({ userId }: { userId: string }) {
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [showNewReflection, setShowNewReflection] = useState(false)
  const [newReflection, setNewReflection] = useState({
    content: '',
    mood: '',
    tags: [] as string[],
    title: ''
  })
  const [tagInput, setTagInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMood, setSelectedMood] = useState('all')
  const [dailyQuote, setDailyQuote] = useState<Quote | null>(null)
  const [insights, setInsights] = useState<string[]>([])

  useEffect(() => {
    loadReflections()
    setDailyQuote(quotes[Math.floor(Math.random() * quotes.length)])
    generateInsights()
  }, [userId])

  const loadReflections = async () => {
    try {
      const data = await reflectionApi.getUserReflections(userId)
      setReflections(data.reflections || [])
    } catch (error) {
      console.error('加载反思记录失败:', error)
    }
  }

  const generateInsights = () => {
    const sampleInsights = [
      '你本周的"认同需求"类型纠结减少了40%，进步明显！',
      '记录显示你在下午时段的行动力最强，建议重要任务安排在此时。',
      '你已经连续7天记录反思，坚持的力量正在改变你的思维模式。',
      '你的情绪波动正在减少，说明"不完美"练习正在起作用。',
      '从记录中看出，你更倾向于"行动顾虑"，建议多使用5秒法则。'
    ]
    setInsights(sampleInsights.slice(0, 2))
  }

  const handleAddReflection = async () => {
    if (!newReflection.content.trim()) return

    try {
      await reflectionApi.create({
        userId,
        content: newReflection.content,
        mood: newReflection.mood,
        tags: newReflection.tags
      })

      setNewReflection({ content: '', mood: '', tags: [], title: '' })
      setTagInput('')
      setShowNewReflection(false)
      loadReflections()
    } catch (error) {
      console.error('添加反思记录失败:', error)
    }
  }

  const handleAddTag = (tag: string) => {
    if (tag && !newReflection.tags.includes(tag)) {
      setNewReflection(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setNewReflection(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const filteredReflections = reflections.filter(reflection => {
    const matchesSearch = reflection.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reflection.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesMood = selectedMood === 'all' || reflection.mood === selectedMood
    return matchesSearch && matchesMood
  })

  const getMoodInfo = (moodValue: string) => {
    return moods.find(m => m.value === moodValue) || moods[2] // 默认平静
  }

  const getQuoteForMood = (mood: string) => {
    return quotes.filter(q => q.mood === mood || q.mood === 'neutral')[0] || quotes[0]
  }

  return (
    <div className="space-y-6">
      {/* 每日金句卡片 */}
      {dailyQuote && (
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-2">今日金句</h3>
                <blockquote className="text-gray-700 italic mb-2">
                  "{dailyQuote.text}"
                </blockquote>
                <p className="text-sm text-gray-600">— {dailyQuote.author}</p>
                <div className="flex gap-2 mt-3">
                  <Badge variant="secondary" className="text-xs">
                    {dailyQuote.category}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setDailyQuote(quotes[Math.floor(Math.random() * quotes.length)])}
                  >
                    换一句
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 智能洞察 */}
      {insights.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-green-800">智能洞察</h3>
            </div>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <p className="text-green-700 text-sm">{insight}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 搜索和筛选 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <Input
                placeholder="搜索反思内容或标签..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedMood} onValueChange={setSelectedMood}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="情绪筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部情绪</SelectItem>
                {moods.map(mood => (
                  <SelectItem key={mood.value} value={mood.value}>
                    {mood.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 新增反思按钮 */}
      <Dialog open={showNewReflection} onOpenChange={setShowNewReflection}>
        <DialogTrigger asChild>
          <Button className="w-full bg-green-500 hover:bg-green-600">
            <Plus className="w-4 h-4 mr-2" />
            新增反思记录
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>记录你的成长</DialogTitle>
            <DialogDescription>
              记录每一次"不完美"的尝试，看见真实的成长轨迹
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* 情绪选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                此刻的心情
              </label>
              <div className="grid grid-cols-3 gap-2">
                {moods.map(mood => (
                  <Button
                    key={mood.value}
                    variant={newReflection.mood === mood.value ? "default" : "outline"}
                    className={`justify-start ${newReflection.mood === mood.value ? mood.bgColor + ' ' + mood.color : ''}`}
                    onClick={() => setNewReflection(prev => ({ ...prev, mood: mood.value }))}
                  >
                    {mood.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* 反思内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                反思内容
              </label>
              <Textarea
                placeholder="记录你的真实感受和想法...

例如：
• 今天尝试了什么不完美的行为？
• 事前有什么担心？
• 实际结果如何？
• 有什么新的感悟？"
                value={newReflection.content}
                onChange={(e) => setNewReflection(prev => ({ ...prev, content: e.target.value }))}
                rows={6}
              />
            </div>

            {/* 标签 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签（帮助分类和回顾）
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="输入标签或选择建议标签"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddTag(tagInput)
                    }
                  }}
                  className="flex-1"
                />
                <Button 
                  onClick={() => handleAddTag(tagInput)}
                  disabled={!tagInput.trim()}
                >
                  添加
                </Button>
              </div>
              
              {/* 建议标签 */}
              <div className="flex flex-wrap gap-2 mb-3">
                {tagSuggestions.slice(0, 8).map(tag => (
                  <Button
                    key={tag}
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddTag(tag)}
                    disabled={newReflection.tags.includes(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>

              {/* 已选标签 */}
              {newReflection.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {newReflection.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => handleRemoveTag(tag)}>
                      {tag} ×
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* 情绪相关金句 */}
            {newReflection.mood && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <h4 className="font-medium text-blue-800 mb-2">为你推荐</h4>
                  <p className="text-blue-700 text-sm italic">
                    "{getQuoteForMood(newReflection.mood).text}"
                  </p>
                  <p className="text-blue-600 text-xs mt-1">
                    — {getQuoteForMood(newReflection.mood).author}
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowNewReflection(false)} className="flex-1">
                取消
              </Button>
              <Button 
                onClick={handleAddReflection} 
                className="flex-1 bg-green-500 hover:bg-green-600"
                disabled={!newReflection.content.trim()}
              >
                保存反思
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 反思记录列表 */}
      <div className="space-y-4">
        {filteredReflections.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">
                {searchTerm || selectedMood !== 'all' ? '没有找到匹配的记录' : '还没有反思记录'}
              </h3>
              <p className="text-gray-500 text-sm">
                {searchTerm || selectedMood !== 'all' 
                  ? '尝试调整搜索条件或筛选器' 
                  : '完成练习后，记得记录你的真实感受'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredReflections.map((reflection) => {
            const moodInfo = getMoodInfo(reflection.mood)
            return (
              <Card key={reflection.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${moodInfo.bgColor} flex items-center justify-center`}>
                        <Heart className={`w-4 h-4 ${moodInfo.color}`} />
                      </div>
                      <div>
                        <Badge variant="secondary" className={`${moodInfo.bgColor} ${moodInfo.color}`}>
                          {moodInfo.label}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(reflection.createdAt).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-4 leading-relaxed whitespace-pre-wrap">
                    {reflection.content}
                  </p>
                  
                  {reflection.tags && reflection.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {reflection.tags.split(',').filter(tag => tag.trim()).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag.trim()}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* 统计信息 */}
      {reflections.length > 0 && (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  共 {reflections.length} 条反思记录
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  最常记录的情绪：
                  <Badge variant="secondary" className="ml-2">
                    {(() => {
                      const moodCounts = reflections.reduce((acc, ref) => {
                        acc[ref.mood] = (acc[ref.mood] || 0) + 1
                        return acc
                      }, {} as Record<string, number>)
                      const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]
                      return topMood ? getMoodInfo(topMood[0]).label : '无'
                    })()}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}