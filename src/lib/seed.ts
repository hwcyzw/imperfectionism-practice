import { db } from '@/lib/db'

const initialPractices = [
  // 社交叛逆类练习
  {
    title: "发一条无配图的朋友圈",
    description: "不使用任何图片或滤镜，只发文字内容，接受不完美的展示",
    category: "社交叛逆",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "打开朋友圈，只输入文字，不配图，不P图，直接发送。观察内心的焦虑感。"
  },
  {
    title: "主动向一位同事请教问题",
    description: "放下\"我必须什么都懂\"的包袱，主动向他人求助",
    category: "社交叛逆",
    difficulty: "中级",
    rewardPoints: 15,
    instructions: "选择一个你不太确定的工作问题，主动向同事请教。承认自己的不知道。"
  },
  {
    title: "在会议中第一个发言",
    description: "不等待完美答案，第一个分享自己的想法，哪怕不成熟",
    category: "社交叛逆",
    difficulty: "高级",
    rewardPoints: 20,
    instructions: "在下次会议讨论时，主动第一个分享观点，不要求观点完美，只要求参与。"
  },
  
  // 微习惯类练习
  {
    title: "用手机备忘录写50字工作总结",
    description: "不求格式完美，只求记录关键信息，培养行动习惯",
    category: "微习惯",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "每天结束时，用手机备忘录写50字左右的工作总结，不要求文笔和格式。"
  },
  {
    title: "设置5分钟计时器整理桌面",
    description: "只整理5分钟，接受不完美的整理结果",
    category: "微习惯",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "设置5分钟计时器，整理桌面。时间到就停止，不管是否整理完。"
  },
  {
    title: "起床后立即做2个俯卧撑",
    description: "用最小的行动开始新的一天，破除\"要么不做要么做绝\"的思维",
    category: "微习惯",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "起床后立即做2个俯卧撑，完成即可。重点是立即行动，不是运动量。"
  },
  
  // 工作叛逆类练习
  {
    title: "先写烂版本，再优化",
    description: "接受第一版本的质量，给自己修改的权利",
    category: "工作叛逆",
    difficulty: "中级",
    rewardPoints: 15,
    instructions: "接到任务后，先快速完成一个烂版本，告诉自己这只是一个初稿。"
  },
  {
    title: "故意不回邮件直到明天",
    description: "对抗\"必须立即回复\"的焦虑，培养延迟满足能力",
    category: "工作叛逆",
    difficulty: "中级",
    rewardPoints: 15,
    instructions: "对于非紧急邮件，故意等到明天再回复。观察世界是否因此崩塌。"
  },
  {
    title: "用语音输入代替打字",
    description: "接受语音转文字的不完美，提高效率胜过完美",
    category: "工作叛逆",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "在写非正式文档时，使用语音输入，接受转写错误，不逐字修改。"
  },
  
  // 日常叛逆类练习
  {
    title: "穿着随意出门买菜",
    description: "放下形象包袱，接受不完美的自己",
    category: "日常叛逆",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "不特意打扮，穿着最舒适随意的衣服出门买菜或散步。"
  },
  {
    title: "故意不整理床铺",
    description: "接受混乱，对抗\"必须井井有条\"的强迫思维",
    category: "日常叛逆",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "起床后故意不整理床铺，保持一天。观察不完美是否真的影响生活。"
  },
  {
    title: "用左手刷牙3分钟",
    description: "接受笨拙和不熟练，重新体验学习过程",
    category: "日常叛逆",
    difficulty: "初级",
    rewardPoints: 10,
    instructions: "尝试用非惯用手刷牙3分钟，接受动作的笨拙感，专注于过程而非结果。"
  }
]

export async function seedPractices() {
  try {
    // 检查是否已有练习数据
    const existingPractices = await db.practice.count()
    
    if (existingPractices === 0) {
      console.log('开始初始化练习数据...')
      
      for (const practice of initialPractices) {
        await db.practice.create({
          data: practice
        })
      }
      
      console.log(`成功创建 ${initialPractices.length} 个练习`)
    } else {
      console.log('练习数据已存在，跳过初始化')
    }
  } catch (error) {
    console.error('初始化练习数据失败:', error)
  }
}

// 如果直接运行此文件
if (require.main === module) {
  seedPractices()
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
}