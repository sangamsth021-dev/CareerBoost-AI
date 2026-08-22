const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

interface ApiOptions {
  method?: string
  body?: any
  token?: string
}

async function fetchApi<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, token } = options

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }))
    throw new Error(error.detail || "Request failed")
  }

  return response.json()
}

// Auth API
export const authApi = {
  signup: (data: { email: string; password: string; name: string }) =>
    fetchApi("/auth/signup", { method: "POST", body: data }),

  login: (data: { email: string; password: string }) =>
    fetchApi("/auth/login", { method: "POST", body: data }),

  getMe: (token: string) =>
    fetchApi("/auth/me", { token }),

  updateMe: (token: string, data: any) =>
    fetchApi("/auth/me", { method: "PUT", body: data, token }),
}

// Resume API
export const resumeApi = {
  upload: async (file: File, token: string) => {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(`${API_BASE}/resumes/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Upload failed" }))
      throw new Error(error.detail || "Upload failed")
    }

    return response.json()
  },

  list: (token: string) =>
    fetchApi("/resumes/", { token }),

  get: (id: number, token: string) =>
    fetchApi(`/resumes/${id}`, { token }),

  delete: (id: number, token: string) =>
    fetchApi(`/resumes/${id}`, { method: "DELETE", token }),
}

// Analysis API
export const analysisApi = {
  analyze: (data: { resume_id: number; jd_text: string; company?: string; role?: string }, token: string) =>
    fetchApi("/analysis/ats", { method: "POST", body: data, token }),

  history: (token: string) =>
    fetchApi("/analysis/history", { token }),
}

// Generator API
export const generatorApi = {
  tailor: (data: { resume_id: number; jd_text: string }, token: string) =>
    fetchApi("/generator/tailor", { method: "POST", body: data, token }),
}

// Applications API
export const applicationsApi = {
  list: (token: string, filters?: { status?: string; company?: string }) => {
    const params = new URLSearchParams()
    if (filters?.status) params.append("status_filter", filters.status)
    if (filters?.company) params.append("company", filters.company)
    const query = params.toString()
    return fetchApi(`/applications/${query ? `?${query}` : ""}`, { token })
  },

  create: (data: any, token: string) =>
    fetchApi("/applications/", { method: "POST", body: data, token }),

  update: (id: number, data: any, token: string) =>
    fetchApi(`/applications/${id}`, { method: "PUT", body: data, token }),

  delete: (id: number, token: string) =>
    fetchApi(`/applications/${id}`, { method: "DELETE", token }),
}

// Dashboard API
export const dashboardApi = {
  get: (token: string) =>
    fetchApi("/dashboard/", { token }),
}
