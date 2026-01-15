"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { apiClient, type Alert } from "@/lib/api-client"
import { ArrowLeft, AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { toast } from "sonner"

export default function AlertHistoryPage() {
  const router = useRouter()
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAllAlerts()
  }, [])

  const loadAllAlerts = async () => {
    try {
      const data = await apiClient.getAllAlerts()
      setAlerts(data)
    } catch (error) {
      toast.error("Error al cargar el historial de alertas")
      console.error("Error loading all alerts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getAlertTypeBadge = (type: string) => {
    if (type === "INCIDENCIA") {
      return (
        <Badge variant="default" className="bg-orange-500">
          Incidencia
        </Badge>
      )
    }
    if (type === "NO_MEALS") {
      return (
        <Badge variant="default" className="bg-red-500">
          Sin Comidas
        </Badge>
      )
    }
    return <Badge variant="secondary">{type}</Badge>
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
            <Button onClick={() => router.push("/admin/dashboard")} variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al Dashboard
            </Button>

            <div className="mb-8">
              <h1 className="mb-2 text-3xl font-bold">Registro de Alertas</h1>
              <p className="text-muted-foreground">Historial completo de todas las alertas del sistema</p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">Cargando historial...</p>
              </div>
            ) : alerts.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <AlertCircle className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-lg font-medium">No hay alertas registradas</p>
                  <p className="text-muted-foreground">Las alertas aparecerán aquí cuando se generen</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <Card key={alert.id} className={alert.status === "RESOLVED" ? "opacity-75" : ""}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            {getAlertTypeBadge(alert.type)}
                            {alert.status === "RESOLVED" ? (
                              <Badge variant="outline" className="border-green-500 text-green-600">
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Resuelta
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-orange-500 text-orange-600">
                                <Clock className="mr-1 h-3 w-3" />
                                Pendiente
                              </Badge>
                            )}
                            <span className="text-sm text-muted-foreground">ID: {alert.id}</span>
                          </div>
                          <CardTitle className="text-lg">Paciente ID: {alert.pacienteId}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-sm font-medium">Mensaje:</p>
                        <p className="text-sm text-muted-foreground">{alert.message}</p>
                      </div>

                      <div className="grid gap-2 text-sm sm:grid-cols-2">
                        <div>
                          <span className="font-medium">Creada:</span> {formatDate(alert.createdAt)}
                        </div>
                        {alert.resolvedAt && (
                          <div>
                            <span className="font-medium">Resuelta:</span> {formatDate(alert.resolvedAt)}
                          </div>
                        )}
                        {alert.forDate && (
                          <div>
                            <span className="font-medium">Fecha asociada:</span> {alert.forDate}
                          </div>
                        )}
                        {alert.createdByUserId && (
                          <div>
                            <span className="font-medium">Usuario:</span> ID {alert.createdByUserId}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </AuthGuard>
  )
}
