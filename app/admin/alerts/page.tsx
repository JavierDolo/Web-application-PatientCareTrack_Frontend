"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { apiClient, type Alert } from "@/lib/api-client"
import { ArrowLeft, Check, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default function AdminAlertsPage() {
  const router = useRouter()
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAlerts()
  }, [])

  const loadAlerts = async () => {
    try {
      const data = await apiClient.getOpenAlerts()
      setAlerts(data)
    } catch (error) {
      toast.error("Error al cargar alertas")
      console.error("Error loading alerts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResolve = async (id: number) => {
    try {
      await apiClient.resolveAlert(id)
      toast.success("Alerta resuelta correctamente")
      loadAlerts()
    } catch (error) {
      toast.error("Error al resolver alerta")
      console.error("Error resolving alert:", error)
    }
  }

  const getAlertTypeLabel = (type: string) => {
    switch (type) {
      case "NO_MEALS":
        return "Sin Comidas"
      case "INCIDENT":
        return "Incidencia"
      default:
        return type
    }
  }

  return (
    <AuthGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto p-6">
          <Button variant="ghost" onClick={() => router.push("/admin/dashboard")} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver al Panel
          </Button>

          <div className="mb-6">
            <h1 className="mb-2 text-3xl font-bold">Registro de Alertas</h1>
            <p className="text-muted-foreground">Revisa y resuelve las incidencias reportadas</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Cargando alertas...</p>
            </div>
          ) : alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-4 rounded-full bg-green-100 p-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <p className="mb-2 text-lg font-medium">No hay alertas pendientes</p>
              <p className="text-muted-foreground">Todas las incidencias han sido resueltas</p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <Card key={alert.id} className="border-orange-200">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-orange-100 p-2">
                          <AlertCircle className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <div className="mb-1 flex items-center gap-2">
                            <CardTitle className="text-base">Paciente ID: {alert.pacienteId}</CardTitle>
                            <Badge variant="secondary">{getAlertTypeLabel(alert.type)}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(alert.createdAt), "PPp", { locale: es })}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => handleResolve(alert.id)}>
                        <Check className="mr-2 h-4 w-4" />
                        Resolver
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{alert.message}</p>
                    {alert.forDate && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Fecha: {format(new Date(alert.forDate), "PP", { locale: es })}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  )
}
