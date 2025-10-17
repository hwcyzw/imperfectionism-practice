'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

type Props = {
  onComplete: (result: any) => void
}

const OPTIONS = [
  { value: 'identity', label: '认同需求（更在意他人评价）' },
  { value: 'action', label: '行动顾虑（害怕行动出错）' },
  { value: 'expectation', label: '过高期待（标准过高不敢开始）' },
  { value: 'mistake', label: '过失担忧（害怕犯错与失败）' },
  { value: 'rumination', label: '纠结不放（过度思考难以决策）' }
]

export default function PerfectionismTest({ onComplete }: Props) {
  const [type, setType] = useState('identity')

  const handleSubmit = () => {
    onComplete({
      type,
      score: 1,
      completedAt: new Date().toISOString()
    })
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">快速自评（选择最贴近你当前状态的一项）</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <RadioGroup value={type} onValueChange={setType} className="space-y-3">
          {OPTIONS.map(opt => (
            <div key={opt.value} className="flex items-center space-x-3">
              <RadioGroupItem value={opt.value} id={opt.value} />
              <Label htmlFor={opt.value} className="cursor-pointer">{opt.label}</Label>
            </div>
          ))}
        </RadioGroup>
        <Button className="w-full" onClick={handleSubmit}>
          完成测试并继续
        </Button>
      </CardContent>
    </Card>
  )
}