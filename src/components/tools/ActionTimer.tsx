'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Clock, Play, Pause, RotateCcw, Zap, Target, Flag } from 'lucide-react'

interface TimerMode {
  id: string
  name: string
  description: string
  duration: number // 秒
  type: 'decision' | 'action' | 'focus'
  color: string
  message: string
}

const timerModes: TimerMode[] = [
  {
    id: '5second-decision',
    name: '5秒决策法',
    description: '基于《5秒法则》，倒计时结束立即行动，不给大脑犹豫机会',
    duration: 5,
    type: 'decision',
    color: 'red',
    message: '5-4-3-2-1-行动！'
  },
  {
    id: '10minute-action',
    name: '10分钟行动',
    description: '承诺只做10分钟，降低行动门槛，通常你会做得更久',
    duration: 600,
    type: 'action',
    color: 'blue',
    message: '专注10分钟，你可以的！'
  },
  {
    id: '2minute-rule',
    name: '2分钟规则',
    description: '如果任务2分钟内能完成，立即就做',
    duration: 120,
    type: 'action',
    color: 'green',
    message: '快速完成，获得成就感！'
  },
  {
    id: '25minute-focus',
    name: '番茄钟专注',
    description: '25分钟专注工作，5分钟休息，提高效率',
    duration: 1500,
    type: 'focus',
    color: 'purple',
    message: '深度专注，拒绝完美主义拖延！'
  },
  {
    id: '1minute-courage',
    name: '1分钟勇气',
    description: '只需要1分钟的勇气，开始那个你害怕的任务',
    duration: 60,
    type: 'decision',
    color: 'orange',
    message: '1分钟，给自己一个机会！'
  }
]

export default function ActionTimer() {
  const [selectedMode, setSelectedMode] = useState<TimerMode | null>(null)
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [completedSessions, setCompletedSessions] = useState<string[]>([])
  const [currentTask, setCurrentTask] = useState('')

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            handleSessionComplete()
            return 0
          }
          return time - 1
        })
      }, 1000)
    } else if (interval) {
      clearInterval(interval)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, isPaused, timeLeft])

  const handleSessionComplete = () => {
    setIsActive(false)
    setIsPaused(false)
    
    if (selectedMode) {
      setCompletedSessions(prev => [...prev, selectedMode.id])
      playCompletionSound()
      showCompletionMessage()
    }
  }

  const playCompletionSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    // 播放成功音效
    oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime) // C5
    oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1) // E5
    oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2) // G5
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const showCompletionMessage = () => {
    // 震动提醒（如果支持）
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200])
    }
    
    // 显示完成消息
    setTimeout(() => {
      alert(`🎉 ${selectedMode?.name} 完成！\n\n${selectedMode?.message}\n\n继续保持行动力！`)
    }, 100)
  }

  const startTimer = (mode: TimerMode) => {
    setSelectedMode(mode)
    setTimeLeft(mode.duration)
    setIsActive(true)
    setIsPaused(false)
  }

  const togglePause = () => {
    setIsPaused(!isPaused)
  }

  const resetTimer = () => {
    setIsActive(false)
    setIsPaused(false)
    if (selectedMode) {
      setTimeLeft(selectedMode.duration)
    }
  }

  const formatTime = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds}秒`
    }
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = selectedMode ? ((selectedMode.duration - timeLeft) / selectedMode.duration) * 100 : 0

  const getColorClasses = (color: string) => {
    const colorMap = {
      red: 'from-red-500 to-red-600 border-red-200',
      blue: 'from-blue-500 to-blue-600 border-blue-200',
      green: 'from-green-500 to-green-600 border-green-200',
      purple: 'from-purple-500 to-purple-600 border-purple-200',
      orange: 'from-orange-500 to-orange-600 border-orange-200'
    }
    return colorMap[color as keyof typeof colorMap] || 'from-gray-500 to-gray-600 border-gray-200'
  }

  if (!selectedMode) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">选择行动模式</h3>
          <p className="text-gray-600">基于《如何成为不完美主义者》的行动策略，用时间约束对抗完美主义</p>
        </div>
        
        <div className="grid gap-4">
          {timerModes.map((mode) => (
            <Card key={mode.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-800">{mode.name}</h4>
                      <Badge variant="outline" className={`text-xs ${
                        mode.type === 'decision' ? 'border-red-200 text-red-600' :
                        mode.type === 'action' ? 'border-blue-200 text-blue-600' :
                        'border-purple-200 text-purple-600'
                      }`}>
                        {mode.type === 'decision' ? '决策' : 
                         mode.type === 'action' ? '行动' : '专注'}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mb-3">{mode.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>时长: {formatTime(mode.duration)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs text-white bg-${mode.color}-500`}>
                        {mode.message}
                      </span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => startTimer(mode)}
                    className={`ml-4 bg-gradient-to-r ${getColorClasses(mode.color)}`}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    开始
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {completedSessions.length > 0 && (
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-green-800 mb-2">今日完成</h4>
              <div className="flex flex-wrap gap-2">
                {completedSessions.map((sessionId, index) => {
                  const mode = timerModes.find(m => m.id === sessionId)
                  return mode ? (
                    <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                      ✓ {mode.name}
                    </Badge>
                  ) : null
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 使用建议 */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-semibold text-blue-800 mb-2">💡 使用建议</h4>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• <strong>5秒决策法</strong>：当你犹豫不决时，立即倒计时，结束就行动</li>
              <li>• <strong>10分钟行动</strong>：降低行动门槛，告诉自己"只做10分钟"</li>
              <li>• <strong>2分钟规则</strong>：小任务立即完成，建立行动惯性</li>
              <li>• <strong>番茄钟</strong>：专注工作，拒绝完美主义的分心和拖延</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedMode.name}</h3>
        <p className="text-gray-600">{selectedMode.description}</p>
      </div>

      {/* 任务输入 */}
      {!isActive && (
        <Card>
          <CardContent className="p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              当前任务（可选）
            </label>
            <input
              type="text"
              value={currentTask}
              onChange={(e) => setCurrentTask(e.target.value)}
              placeholder="例如：写报告第一段、回复邮件、整理桌面..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </CardContent>
        </Card>
      )}

      {/* 计时器显示 */}
      <Card className={`bg-gradient-to-br ${getColorClasses(selectedMode.color).split(' ')[0]} to-${getColorClasses(selectedMode.color).split(' ')[1].split('-')[1]}-50 border-${getColorClasses(selectedMode.color).split(' ')[2]}`}>
        <CardContent className="p-8 text-center">
          <div className={`text-6xl font-bold text-${selectedMode.color}-600 mb-4`}>
            {formatTime(timeLeft)}
          </div>
          <Progress value={progress} className="h-3 mb-4" />
          
          {currentTask && (
            <p className="text-gray-700 font-medium mb-2">
              📋 {currentTask}
            </p>
          )}
          
          <p className="text-gray-600">
            {isPaused ? '已暂停' : 
             timeLeft <= 10 && timeLeft > 0 ? '即将完成！' :
             isActive ? selectedMode.message : '准备开始'}
          </p>

          {/* 倒计时提醒 */}
          {timeLeft <= 5 && timeLeft > 0 && isActive && (
            <div className="mt-4 text-2xl font-bold text-red-600 animate-pulse">
              {timeLeft}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 控制按钮 */}
      <div className="flex gap-3 justify-center">
        {!isActive ? (
          <Button 
            onClick={() => setIsActive(true)}
            className={`bg-gradient-to-r ${getColorClasses(selectedMode.color)}`}
          >
            <Play className="w-4 h-4 mr-2" />
            开始计时
          </Button>
        ) : (
          <Button 
            onClick={togglePause}
            variant={isPaused ? "default" : "outline"}
            className={isPaused ? `bg-gradient-to-r ${getColorClasses(selectedMode.color)}` : ""}
          >
            {isPaused ? (
              <>
                <Play className="w-4 h-4 mr-2" />
                继续
              </>
            ) : (
              <>
                <Pause className="w-4 h-4 mr-2" />
                暂停
              </>
            )}
          </Button>
        )}
        
        <Button 
          onClick={resetTimer}
          variant="outline"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          重置
        </Button>

        <Button 
          onClick={() => {
            setSelectedMode(null)
            setCurrentTask('')
            setIsActive(false)
            setIsPaused(false)
          }}
          variant="outline"
        >
          选择其他模式
        </Button>
      </div>

      {/* 激励信息 */}
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
        <CardContent className="p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">
            {selectedMode.type === 'decision' ? '🎯 决策时刻' :
             selectedMode.type === 'action' ? '⚡ 行动时刻' : '🧘 专注时刻'}
          </h4>
          <p className="text-yellow-700 text-sm">
            {selectedMode.type === 'decision' ? 
              '完美主义者常常陷入分析瘫痪。记住：不需要完美的决定，只需要开始的决定。' :
             selectedMode.type === 'action' ? 
              '行动创造动力，不是等待动力。开始的那一刻，你就已经战胜了完美主义。' :
              '深度专注是对抗完美主义分心的利器。专注当下，不担心结果。'}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}