import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取用户练习记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const logs = await db.userPracticeLog.findMany({
      where: { userId },
      include: {
        practice: true
      },
      orderBy: { completedAt: 'desc' }
    })

    return NextResponse.json({ logs })
  } catch (error) {
    console.error('Error fetching practice logs:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 创建练习记录
export async function POST(request: NextRequest) {
  try {
    const { userId, practiceId, reflection } = await request.json()

    if (!userId || !practiceId) {
      return NextResponse.json({ error: 'User ID and Practice ID are required' }, { status: 400 })
    }

    // 获取练习信息
    const practice = await db.practice.findUnique({
      where: { id: practiceId }
    })

    if (!practice) {
      return NextResponse.json({ error: 'Practice not found' }, { status: 404 })
    }

    // 创建练习记录
    const log = await db.userPracticeLog.create({
      data: {
        userId,
        practiceId,
        reflection,
        pointsEarned: practice.rewardPoints,
        difficulty: practice.difficulty
      },
      include: {
        practice: true
      }
    })

    // 更新用户能量值
    await db.user.update({
      where: { id: userId },
      data: {
        totalEnergy: {
          increment: practice.rewardPoints
        },
        lastActiveDate: new Date()
      }
    })

    return NextResponse.json({ log })
  } catch (error) {
    console.error('Error creating practice log:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}