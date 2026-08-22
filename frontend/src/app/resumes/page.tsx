"use client"

import { useEffect, useState, useRef } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { resumeApi } from "@/lib/api"
import { useAuthStore } from "@/stores/authStore"
import { formatDate } from "@/lib/utils"
import { Upload, FileText, Trash2, Eye, AlertCircle } from "lucide-react"

interface Resume {
  id: number
  file_name: string
  file_size: number | null
  parsed_json: string | null
  created_at: string
}

export default function ResumesPage() {
  const { token } = useAuthStore()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null)
  const [parsedData, setParsedData] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchResumes()
  }, [token])

  const fetchResumes = async () => {
    if (!token) return
    try {
      const result = await resumeApi.list(token)
      setResumes(result as Resume[])
    } catch (err) {
      console.error("Failed to fetch resumes:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !token) return

    setUploading(true)
    setError("")

    try {
      await resumeApi.upload(file, token)
      await fetchResumes()
    } catch (err: any) {
      setError(err.message || "Upload failed")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm("Are you sure you want to delete this resume?")) return

    try {
      await resumeApi.delete(id, token)
      setResumes(resumes.filter((r) => r.id !== id))
      if (selectedResume?.id === id) {
        setSelectedResume(null)
        setParsedData(null)
      }
    } catch (err) {
      console.error("Failed to delete resume:", err)
    }
  }

  const handleView = (resume: Resume) => {
    setSelectedResume(resume)
    if (resume.parsed_json) {
      setParsedData(JSON.parse(resume.parsed_json))
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Resumes</h1>
            <p className="text-muted-foreground">Upload and manage your resumes</p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleUpload}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="gap-2"
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload Resume"}
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Resume List */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Uploaded Resumes</h2>
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="h-6 w-6 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : resumes.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No resumes uploaded yet</p>
                  <p className="text-sm text-muted-foreground">Upload your first resume to get started</p>
                </CardContent>
              </Card>
            ) : (
              resumes.map((resume) => (
                <Card
                  key={resume.id}
                  className={`cursor-pointer transition-colors ${
                    selectedResume?.id === resume.id ? "border-primary" : ""
                  }`}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{resume.file_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(resume.created_at)}
                          {resume.file_size && ` • ${(resume.file_size / 1024).toFixed(1)} KB`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleView(resume)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(resume.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Parsed Preview */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Parsed Preview</h2>
            {parsedData ? (
              <Card>
                <CardContent className="p-6 space-y-4">
                  {/* Basic Info */}
                  {parsedData.basic_info && (
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Basic Info</h3>
                      <div className="space-y-1 text-sm">
                        {parsedData.basic_info.name && (
                          <p><strong>Name:</strong> {parsedData.basic_info.name}</p>
                        )}
                        {parsedData.basic_info.email && (
                          <p><strong>Email:</strong> {parsedData.basic_info.email}</p>
                        )}
                        {parsedData.basic_info.phone && (
                          <p><strong>Phone:</strong> {parsedData.basic_info.phone}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Skills */}
                  {parsedData.skills && parsedData.skills.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {parsedData.skills.map((skill: string, i: number) => (
                          <Badge key={i} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {parsedData.education && parsedData.education.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Education</h3>
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {parsedData.education.map((edu: string, i: number) => (
                          <li key={i}>{edu}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Experience */}
                  {parsedData.experience && parsedData.experience.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Experience</h3>
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {parsedData.experience.map((exp: string, i: number) => (
                          <li key={i}>{exp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Projects */}
                  {parsedData.projects && parsedData.projects.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-primary mb-2">Projects</h3>
                      <ul className="list-disc list-inside text-sm space-y-1">
                        {parsedData.projects.map((proj: string, i: number) => (
                          <li key={i}>{proj}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Eye className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Select a resume to view parsed data</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
