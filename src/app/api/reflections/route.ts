import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取用户反思记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const reflections = await db.reflectionEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ reflections })
  } catch (error) {
    console.error('Error fetching reflections:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 创建反思记录
export async function POST(request: NextRequest) {
  try {
    const { userId, content, tags, mood } = await request.json()

    if (!userId || !content) {
      return NextResponse.json({ error: 'User ID and content are required' }, { status: 400 })
    }

    const reflection = await db.reflectionEntry.create({
      data: {
        userId,
        content,
        tags: tags ? tags.join(',') : '',
        mood
      }
    })

    // 给予反思记录能量值奖励
    await db.user.update({
      where: { id: userId },
      data: {
        totalEnergy: {
          increment: 5
        }
      }
    })

    return NextResponse.json({ reflection })
  } catch (error) {
    console.error('Error creating reflection:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}