// API基础URL
const API_BASE = '/api'

// 通用API请求函数
async function apiRequest(url: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API请求失败: ${response.statusText}`)
  }

  return response.json()
}

// 用户相关API
export const userApi = {
  // 获取或创建用户
  getOrCreate: async (email: string) => {
    return apiRequest(`/users?email=${email}`)
  },

  // 更新用户信息
  update: async (email: string, data: any) => {
    return apiRequest('/users', {
      method: 'PUT',
      body: JSON.stringify({ email, ...data }),
    })
  },
}

// 练习相关API
export const practiceApi = {
  // 获取练习列表
  getAll: async (filters?: { category?: string; difficulty?: string }) => {
    const params = new URLSearchParams()
    if (filters?.category) params.append('category', filters.category)
    if (filters?.difficulty) params.append('difficulty', filters.difficulty)
    
    return apiRequest(`/practices?${params.toString()}`)
  },

  // 创建练习
  create: async (data: any) => {
    return apiRequest('/practices', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}

// 练习记录相关API
export const practiceLogApi = {
  // 获取用户练习记录
  getUserLogs: async (userId: string) => {
    return apiRequest(`/practice-logs?userId=${userId}`)
  },

  // 创建练习记录
  create: async (data: { userId: string; practiceId: string; reflection?: string }) => {
    return apiRequest('/practice-logs', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}

// 干预相关API
export const interventionApi = {
  // 获取用户干预记录
  getUserInterventions: async (userId: string) => {
    return apiRequest(`/interventions?userId=${userId}`)
  },

  // 创建干预记录
  create: async (data: { userId: string; type: string; action: string; description?: string }) => {
    return apiRequest('/interventions', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}

// 反思相关API
export const reflectionApi = {
  // 获取用户反思记录
  getUserReflections: async (userId: string) => {
    return apiRequest(`/reflections?userId=${userId}`)
  },

  // 创建反思记录
  create: async (data: { userId: string; content: string; tags?: string[]; mood?: string }) => {
    return apiRequest('/reflections', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
}

// 数据种子API
export const seedApi = {
  // 初始化数据
  init: async () => {
    return apiRequest('/seed', {
      method: 'POST',
    })
  },
}