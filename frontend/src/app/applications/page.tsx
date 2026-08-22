"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { applicationsApi } from "@/lib/api"
import { useAuthStore } from "@/stores/authStore"
import { formatDate, getStatusColor } from "@/lib/utils"
import { Plus, Trash2, Edit2, ExternalLink, Briefcase, X } from "lucide-react"

interface Application {
  id: number
  company: string
  role: string
  location: string | null
  job_url: string | null
  status: string
  date_applied: string
  notes: string | null
  ats_score_snapshot: number | null
  created_at: string
}

const STATUS_OPTIONS = [
  { value: "applied", label: "Applied" },
  { value: "screening", label: "Screening" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
]

export default function ApplicationsPage() {
  const { token } = useAuthStore()
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "",
    job_url: "",
    status: "applied",
    notes: "",
    ats_score_snapshot: "",
  })
  const [filterStatus, setFilterStatus] = useState("")

  useEffect(() => {
    fetchApplications()
  }, [token, filterStatus])

  const fetchApplications = async () => {
    if (!token) return
    try {
      const filters = filterStatus ? { status: filterStatus } : undefined
      const data = await applicationsApi.list(token, filters)
      setApplications(data as Application[])
    } catch (err) {
      console.error("Failed to fetch applications:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    const payload = {
      company: form.company,
      role: form.role,
      location: form.location || undefined,
      job_url: form.job_url || undefined,
      status: form.status,
      notes: form.notes || undefined,
      ats_score_snapshot: form.ats_score_snapshot ? parseInt(form.ats_score_snapshot) : undefined,
    }

    try {
      if (editingId) {
        await applicationsApi.update(editingId, payload, token)
      } else {
        await applicationsApi.create(payload, token)
      }
      setShowForm(false)
      setEditingId(null)
      resetForm()
      await fetchApplications()
    } catch (err) {
      console.error("Failed to save application:", err)
    }
  }

  const handleEdit = (app: Application) => {
    setForm({
      company: app.company,
      role: app.role,
      location: app.location || "",
      job_url: app.job_url || "",
      status: app.status,
      notes: app.notes || "",
      ats_score_snapshot: app.ats_score_snapshot?.toString() || "",
    })
    setEditingId(app.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this application?")) return

    try {
      await applicationsApi.delete(id, token)
      setApplications(applications.filter((a) => a.id !== id))
    } catch (err) {
      console.error("Failed to delete application:", err)
    }
  }

  const resetForm = () => {
    setForm({
      company: "",
      role: "",
      location: "",
      job_url: "",
      status: "applied",
      notes: "",
      ats_score_snapshot: "",
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Applications</h1>
            <p className="text-muted-foreground">Track your job applications</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">All Status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <Button
              onClick={() => {
                resetForm()
                setEditingId(null)
                setShowForm(true)
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{editingId ? "Edit Application" : "New Application"}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="company">Company *</Label>
                    <Input
                      id="company"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role *</Label>
                    <Input
                      id="role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="job_url">Job URL</Label>
                    <Input
                      id="job_url"
                      value={form.job_url}
                      onChange={(e) => setForm({ ...form, job_url: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ats_score">ATS Score Snapshot</Label>
                    <Input
                      id="ats_score"
                      type="number"
                      min="0"
                      max="100"
                      value={form.ats_score_snapshot}
                      onChange={(e) => setForm({ ...form, ats_score_snapshot: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Any notes about this application..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit">{editingId ? "Update" : "Add"} Application</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Applications List */}
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : applications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No applications yet</p>
              <p className="text-sm text-muted-foreground">Add your first application to start tracking</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <Card key={app.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Briefcase className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{app.company}</h3>
                        <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{app.role}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        {app.location && <span>📍 {app.location}</span>}
                        <span>📅 {formatDate(app.date_applied)}</span>
                        {app.ats_score_snapshot && (
                          <span className={`font-medium ${app.ats_score_snapshot >= 70 ? "text-green-600" : "text-yellow-600"}`}>
                            🎯 ATS: {app.ats_score_snapshot}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {app.job_url && (
                      <a
                        href={app.job_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(app)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(app.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
