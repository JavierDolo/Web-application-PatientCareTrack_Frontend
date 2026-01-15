const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private getAuthToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem("authToken")
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getAuthToken()
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || `HTTP error! status: ${response.status}`)
    }

    if (response.status === 204) {
      return {} as T
    }

    const contentType = response.headers.get("content-type")
    if (contentType?.includes("application/json")) {
      return response.json()
    } else {
      return response.text() as T
    }
  }

  // Auth endpoints
  async login(username: string, password: string): Promise<string> {
    const token = await this.request<string>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })

    if (typeof window !== "undefined") {
      localStorage.setItem("authToken", token)
    }
    return token
  }

  async detectUserRole(): Promise<"ADMIN" | "USER"> {
    try {
      // Try to access admin-only endpoint
      await this.request<{ openCount: number }>("/admin/alerts/count")
      return "ADMIN"
    } catch (error) {
      // If admin endpoint fails, user is not admin
      return "USER"
    }
  }

  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken")
    }
  }

  // User endpoints - My Patients
  async getMyPatients(): Promise<PatientSummary[]> {
    return this.request<PatientSummary[]>("/me/patients")
  }

  async getMyPatient(id: number): Promise<PatientDetail> {
    return this.request<PatientDetail>(`/me/patients/${id}`)
  }

  async createPatientRecord(patientId: number, record: PatientRecordRequest): Promise<PatientRecord> {
    return this.request<PatientRecord>(`/me/patients/${patientId}/records`, {
      method: "POST",
      body: JSON.stringify(record),
    })
  }

  // Admin endpoints - Patients
  async getAllPatients(): Promise<PatientDetail[]> {
    return this.request<PatientDetail[]>("/admin/patients")
  }

  async getPatient(id: number): Promise<PatientDetail> {
    return this.request<PatientDetail>(`/admin/patients/${id}`)
  }

  async createPatient(patient: PatientCreateRequest): Promise<void> {
    return this.request<void>("/admin/patients", {
      method: "POST",
      body: JSON.stringify(patient),
    })
  }

  async updatePatient(id: number, patient: PatientUpdateRequest): Promise<PatientDetail> {
    return this.request<PatientDetail>(`/admin/patients/${id}`, {
      method: "PUT",
      body: JSON.stringify(patient),
    })
  }

  async deletePatient(id: number): Promise<void> {
    return this.request<void>(`/admin/patients/${id}`, {
      method: "DELETE",
    })
  }

  async assignPatient(patientId: number, userId: number): Promise<void> {
    return this.request<void>(`/admin/patients/${patientId}/assign/${userId}`, {
      method: "PUT",
    })
  }

  // Admin endpoints - Users
  async getAllUsers(): Promise<UserSummary[]> {
    return this.request<UserSummary[]>("/admin/users")
  }

  async getUser(id: number): Promise<UserSummary> {
    return this.request<UserSummary>(`/admin/users/${id}`)
  }

  async createUser(user: UserCreateRequest): Promise<void> {
    return this.request<void>("/admin/users", {
      method: "POST",
      body: JSON.stringify(user),
    })
  }

  async deleteUser(id: number): Promise<void> {
    return this.request<void>(`/admin/users/${id}`, {
      method: "DELETE",
    })
  }

  async resetUserPassword(id: number, newPassword: string): Promise<void> {
    return this.request<void>(`/admin/users/${id}/password`, {
      method: "PUT",
      body: JSON.stringify({ newPassword }),
    })
  }

  // Admin endpoints - Alerts
  async getOpenAlerts(): Promise<Alert[]> {
    return this.request<Alert[]>("/admin/alerts")
  }

  async getAllAlerts(): Promise<Alert[]> {
    return this.request<Alert[]>("/admin/alerts/all")
  }

  async getAlertCount(): Promise<{ openCount: number }> {
    return this.request<{ openCount: number }>("/admin/alerts/count")
  }

  async resolveAlert(id: number): Promise<void> {
    return this.request<void>(`/admin/alerts/${id}/resolve`, {
      method: "PATCH",
    })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)

// Type definitions
export interface PatientSummary {
  id: number
  nombre: string
  imageUrl: string
}

export interface PatientDetail {
  id: number
  nombre: string
  edad: number
  historialMedico: string
  observacionesGenerales: string
  imageUrl: string
  assignedUserId: number | null
}

export interface PatientCreateRequest {
  nombre: string
  edad: number
  historialMedico: string
  observacionesGenerales: string
  imageUrl?: string
  assignedUserId?: number
}

export interface PatientUpdateRequest {
  nombre: string
  edad: number
  historialMedico: string
  observacionesGenerales: string
  imageUrl?: string
}

export interface UserSummary {
  id: number
  username: string
  role: "ADMIN" | "USER"
}

export interface UserCreateRequest {
  username: string
  password: string
  role: "ADMIN" | "USER"
}

export interface Alert {
  id: number
  type: string
  status: "OPEN" | "RESOLVED"
  pacienteId: number
  createdByUserId: number | null
  message: string
  forDate: string | null
  createdAt: string
  resolvedAt: string | null
}

export type RecordType = "DESAYUNO" | "COMIDA" | "CENA" | "DEPOSICION" | "LIQUIDOS" | "ASEO" | "INCIDENCIA"

export interface PatientRecordRequest {
  tipo: RecordType
  comentario?: string
  notificarIncidencia: boolean
  realizado?: boolean // for meals
  hizoDeposicion?: boolean
  deposicionCalidad?: "NORMAL" | "FECALOMA" | "BLANDA"
  liquidosMl?: number
  aseoTipo?: "ASEO" | "DUCHA"
}

export interface PatientRecord {
  id: number
  pacienteId: number
  creadoPorUserId: number
  tipo: RecordType
  comentario: string | null
  notificarIncidencia: boolean
  createdAt: string
}
