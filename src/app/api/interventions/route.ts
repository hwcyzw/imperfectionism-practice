import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取用户干预记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const interventions = await db.interventionLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ interventions })
  } catch (error) {
    console.error('Error fetching interventions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 创建干预记录
export async function POST(request: NextRequest) {
  try {
    const { userId, type, action, description } = await request.json()

    if (!userId || !type || !action) {
      return NextResponse.json({ error: 'User ID, type, and action are required' }, { status: 400 })
    }

    const intervention = await db.interventionLog.create({
      data: {
        userId,
        type,
        action,
        description
      }
    })

    // 如果用户选择了"做了"，给予少量能量值奖励
    if (action === '做了') {
      await db.user.update({
        where: { id: userId },
        data: {
          totalEnergy: {
            increment: 5
          }
        }
      })
    }

    return NextResponse.json({ intervention })
  } catch (error) {
    console.error('Error creating intervention:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}