"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { apiClient } from "@/lib/api-client"
import { Users, FileText, Bell, UserPlus, AlertCircle } from "lucide-react"
import { toast } from "sonner"

export default function AdminDashboardPage() {
  const router = useRouter()
  const [alertCount, setAlertCount] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAlertCount()
  }, [])

  const loadAlertCount = async () => {
    try {
      const data = await apiClient.getAlertCount()
      setAlertCount(data.openCount)
    } catch (error) {
      toast.error("Error al cargar alertas")
      console.error("Error loading alerts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthGuard requireAdmin>
      <div className="relative min-h-screen">
        <div
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/medical_bg.jpg')" }}
        />
        <div className="fixed inset-0 bg-white/85" />
        <div className="relative z-10 min-h-screen">
          <Navbar />
          <main className="container mx-auto p-6">
            <div className="mb-8">
              <h1 className="mb-2 text-3xl font-bold">Panel de Administración</h1>
              <p className="text-muted-foreground">Gestiona pacientes, usuarios y revisa las alertas del sistema</p>
            </div>

            <div className="mb-8">
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-orange-500 p-3">
                        <AlertCircle className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">Alertas Pendientes</CardTitle>
                        <CardDescription>Incidencias reportadas por auxiliares</CardDescription>
                      </div>
                    </div>
                    <Badge variant="destructive" className="h-12 min-w-12 text-xl">
                      {isLoading ? "..." : alertCount}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => router.push("/admin/alerts")} variant="default" className="w-full sm:w-auto">
                    <Bell className="mr-2 h-4 w-4" />
                    Ver Todas las Alertas
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="mb-6">
              <h2 className="mb-4 text-xl font-semibold">Acciones Rápidas</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/patients/new")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-blue-100 p-2">
                        <UserPlus className="h-5 w-5 text-blue-600" />
                      </div>
                      <CardTitle className="text-base">Añadir Paciente</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Registra un nuevo paciente en el sistema</p>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/users/new")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-green-100 p-2">
                        <Users className="h-5 w-5 text-green-600" />
                      </div>
                      <CardTitle className="text-base">Añadir Usuario</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Crea una nueva cuenta de auxiliar o administrador</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xl font-semibold">Gestión</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/patients")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-purple-100 p-2">
                        <FileText className="h-5 w-5 text-purple-600" />
                      </div>
                      <CardTitle className="text-base">Gestionar Pacientes</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Ver, modificar o eliminar fichas de pacientes</p>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/users")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-teal-100 p-2">
                        <Users className="h-5 w-5 text-teal-600" />
                      </div>
                      <CardTitle className="text-base">Gestionar Usuarios</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Administra usuarios y modifica contraseñas</p>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/alerts")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-orange-100 p-2">
                        <Bell className="h-5 w-5 text-orange-600" />
                      </div>
                      <CardTitle className="text-base">Alertas Pendientes</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Ver y resolver incidencias sin resolver</p>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => router.push("/admin/alerts/history")}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-red-100 p-2">
                        <Bell className="h-5 w-5 text-red-600" />
                      </div>
                      <CardTitle className="text-base">Registro de Alertas</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Ver historial completo de todas las alertas</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
