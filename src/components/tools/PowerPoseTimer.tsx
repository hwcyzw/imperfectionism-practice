'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Heart, Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react'

interface PowerPose {
  id: string
  name: string
  description: string
  duration: number // 秒
  instructions: string[]
  benefits: string[]
}

const powerPoses: PowerPose[] = [
  {
    id: 'superhero',
    name: '超人姿势',
    description: '双手叉腰，挺胸抬头，双脚分开与肩同宽',
    duration: 120,
    instructions: [
      '双脚分开与肩同宽，站稳',
      '双手叉腰，手肘向后展开',
      '挺胸抬头，下巴微抬',
      '保持深呼吸，感受力量'
    ],
    benefits: ['提升自信', '降低压力', '增强决策力']
  },
  {
    id: 'victory',
    name: '胜利姿势',
    description: '双臂高举呈V字形，挺胸站立',
    duration: 120,
    instructions: [
      '双脚并拢或微微分开',
      '双臂高举过头顶呈V字形',
      '挺胸，下巴微抬',
      '保持微笑，感受胜利'
    ],
    benefits: ['提升情绪', '增强动力', '减轻焦虑']
  },
  {
    id: 'ceo',
    name: 'CEO姿势',
    description: '身体后仰，双手放在脑后，双脚放在桌上',
    duration: 120,
    instructions: [
      '舒适地坐在椅子上',
      '身体向后靠',
      '双手放在脑后',
      '双脚可以放在地上或矮桌上'
    ],
    benefits: ['提升掌控感', '降低紧张', '增强自信']
  }
]

export default function PowerPoseTimer() {
  const [selectedPose, setSelectedPose] = useState<PowerPose | null>(null)
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [completedPoses, setCompletedPoses] = useState<string[]>([])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            setIsActive(false)
            handlePoseComplete()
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
  }, [isActive, timeLeft])

  const handlePoseComplete = () => {
    if (selectedPose) {
      setCompletedPoses(prev => [...prev, selectedPose.id])
      // 播放完成音效
      if (!isMuted) {
        playCompletionSound()
      }
    }
  }

  const playCompletionSound = () => {
    // 创建简单的完成音效
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    oscillator.frequency.value = 523.25 // C5音符
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const startPose = (pose: PowerPose) => {
    setSelectedPose(pose)
    setTimeLeft(pose.duration)
    setCurrentStep(0)
    setIsActive(true)
  }

  const toggleTimer = () => {
    setIsActive(!isActive)
  }

  const resetTimer = () => {
    setIsActive(false)
    if (selectedPose) {
      setTimeLeft(selectedPose.duration)
      setCurrentStep(0)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = selectedPose ? ((selectedPose.duration - timeLeft) / selectedPose.duration) * 100 : 0

  if (!selectedPose) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">选择自信姿势</h3>
          <p className="text-gray-600">基于科学研究，2分钟自信姿势训练能显著提升行动力</p>
        </div>
        
        <div className="grid gap-4">
          {powerPoses.map((pose) => (
            <Card key={pose.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 mb-2">{pose.name}</h4>
                    <p className="text-gray-600 mb-3">{pose.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pose.benefits.map((benefit, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {benefit}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">时长: {Math.floor(pose.duration / 60)}分钟</p>
                  </div>
                  <Button 
                    onClick={() => startPose(pose)}
                    className="ml-4 bg-red-500 hover:bg-red-600"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    开始
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {completedPoses.length > 0 && (
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-green-800 mb-2">今日完成</h4>
              <div className="flex gap-2">
                {completedPoses.map((poseId, index) => {
                  const pose = powerPoses.find(p => p.id === poseId)
                  return pose ? (
                    <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                      ✓ {pose.name}
                    </Badge>
                  ) : null
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedPose.name}</h3>
        <p className="text-gray-600">{selectedPose.description}</p>
      </div>

      {/* 计时器显示 */}
      <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
        <CardContent className="p-8 text-center">
          <div className="text-6xl font-bold text-red-600 mb-4">
            {formatTime(timeLeft)}
          </div>
          <Progress value={progress} className="h-3 mb-4" />
          <p className="text-gray-600">
            {isActive ? '保持姿势，深呼吸...' : '准备开始训练'}
          </p>
        </CardContent>
      </Card>

      {/* 指导步骤 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">动作指导</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {selectedPose.instructions.map((instruction, index) => (
              <div 
                key={index} 
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  index === currentStep ? 'bg-red-50 border border-red-200' : 'bg-gray-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  index === currentStep ? 'bg-red-500 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <span className={index === currentStep ? 'font-medium text-gray-800' : 'text-gray-600'}>
                  {instruction}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 控制按钮 */}
      <div className="flex gap-3 justify-center">
        <Button 
          onClick={toggleTimer}
          variant={isActive ? "outline" : "default"}
          className={isActive ? "" : "bg-red-500 hover:bg-red-600"}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4 mr-2" />
              暂停
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              继续
            </>
          )}
        </Button>
        
        <Button 
          onClick={resetTimer}
          variant="outline"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          重置
        </Button>

        <Button 
          onClick={() => setIsMuted(!isMuted)}
          variant="outline"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </Button>

        <Button 
          onClick={() => setSelectedPose(null)}
          variant="outline"
        >
          选择其他姿势
        </Button>
      </div>

      {/* 益处提醒 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h4 className="font-semibold text-blue-800 mb-2">科学依据</h4>
          <p className="text-blue-700 text-sm">
            哈佛大学研究表明，保持2分钟自信姿势能提升20%的睾酮水平，降低25%的皮质醇水平，
            从而显著增强自信和决策能力。这是对抗完美主义和行动顾虑的有效工具。
          </p>
        </CardContent>
      </Card>
    </div>
  )
}