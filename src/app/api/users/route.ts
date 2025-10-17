import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// 获取或创建用户
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    let user = await db.user.findUnique({
      where: { email }
    })

    if (!user) {
      // 创建新用户
      user = await db.user.create({
        data: {
          email,
          name: email.split('@')[0], // 从邮箱提取用户名
          perfectionismTypes: '',
          totalEnergy: 0,
          level: '萌芽级',
          badges: '',
          currentStreak: 0
        }
      })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// 更新用户信息
export async function PUT(request: NextRequest) {
  try {
    const { email, ...updateData } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await db.user.update({
      where: { email },
      data: updateData
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}