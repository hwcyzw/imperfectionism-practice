import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取所有练习
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')

    const where: any = {}
    if (category) where.category = category
    if (difficulty) where.difficulty = difficulty

    const practices = await db.practice.findMany({
      where,
      orderBy: { createdAt: 'asc' }
    })

    return NextResponse.json({ practices })
  } catch (error) {
    console.error('Error fetching practices:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 创建新练习
export async function POST(request: NextRequest) {
  try {
    const { title, description, category, difficulty, rewardPoints, instructions } = await request.json()

    if (!title || !description || !category || !difficulty || !rewardPoints) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const practice = await db.practice.create({
      data: {
        title,
        description,
        category,
        difficulty,
        rewardPoints,
        instructions
      }
    })

    return NextResponse.json({ practice })
  } catch (error) {
    console.error('Error creating practice:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}