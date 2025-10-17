import { NextResponse } from 'next/server'
import { seedPractices } from '@/lib/seed'

export async function POST() {
  try {
    await seedPractices()
    return NextResponse.json({ message: '数据初始化成功' })
  } catch (error) {
    console.error('数据初始化失败:', error)
    return NextResponse.json({ error: '数据初始化失败' }, { status: 500 })
  }
}