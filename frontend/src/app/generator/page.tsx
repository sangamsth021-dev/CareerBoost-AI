"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { generatorApi, resumeApi } from "@/lib/api"
import { useAuthStore } from "@/stores/authStore"
import { Sparkles, FileText, Lightbulb, Copy, Check } from "lucide-react"

interface Resume {
  id: number
  file_name: string
}

interface TailoredResult {
  optimized_summary: string
  reordered_skills: string[]
  revised_experience: any[]
  original_resume: any
}

export default function GeneratorPage() {
  const { token } = useAuthStore()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null)
  const [jdText, setJdText] = useState("")
  const [result, setResult] = useState<TailoredResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    const fetchResumes = async () => {
      if (!token) return
      try {
        const data = await resumeApi.list(token)
        setResumes(data as Resume[])
      } catch (err) {
        console.error("Failed to fetch resumes:", err)
      }
    }
    fetchResumes()
  }, [token])

  const handleGenerate = async () => {
    if (!selectedResumeId || !jdText.trim()) {
      setError("Please select a resume and enter a job description")
      return
    }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      const data = await generatorApi.tailor(
        { resume_id: selectedResumeId, jd_text: jdText },
        token!
      )
      setResult(data as TailoredResult)
    } catch (err: any) {
      setError(err.message || "Generation failed")
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Resume Generator</h1>
          <p className="text-muted-foreground">Generate a tailored resume for a specific job description</p>
        </div>

        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate Tailored Resume
            </CardTitle>
            <CardDescription>
              Select your resume and paste the job description to get an optimized version
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="resume">Select Resume</Label>
              <select
                id="resume"
                value={selectedResumeId || ""}
                onChange={(e) => setSelectedResumeId(Number(e.target.value) || null)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Choose a resume...</option>
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.file_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jd">Job Description</Label>
              <Textarea
                id="jd"
                placeholder="Paste the job description here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                className="min-h-[200px]"
              />
            </div>

            <Button onClick={handleGenerate} disabled={loading} className="gap-2">
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating..." : "Generate Tailored Resume"}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Optimized Summary */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Optimized Professional Summary
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(result.optimized_summary, "summary")}
                >
                  {copied === "summary" ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.optimized_summary}</p>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Reordered Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Optimized Skills Order</CardTitle>
                  <CardDescription>Skills prioritized based on job relevance</CardDescription>
                </CardHeader>
                <CardContent>
                  {result.reordered_skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {result.reordered_skills.map((skill, i) => (
                        <Badge
                          key={i}
                          variant={i < 5 ? "default" : "secondary"}
                          className={i < 5 ? "bg-primary" : ""}
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No skills found</p>
                  )}
                </CardContent>
              </Card>

              {/* Experience Suggestions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    Experience Tips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.revised_experience.length > 0 ? (
                    <ul className="space-y-3">
                      {result.revised_experience.map((exp, i) => (
                        <li key={i} className="text-sm">
                          <p className="font-medium">{exp.company || exp.title || `Role ${i + 1}`}</p>
                          {exp.suggestion && (
                            <p className="text-muted-foreground mt-1">💡 {exp.suggestion}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">No experience data available</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Original Resume Data */}
            {result.original_resume && (
              <Card>
                <CardHeader>
                  <CardTitle>Original Resume Data</CardTitle>
                  <CardDescription>Reference your original parsed resume</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    {result.original_resume.basic_info && (
                      <div>
                        <h4 className="font-medium mb-2">Basic Info</h4>
                        <pre className="text-xs bg-muted p-3 rounded-md overflow-auto">
                          {JSON.stringify(result.original_resume.basic_info, null, 2)}
                        </pre>
                      </div>
                    )}
                    {result.original_resume.skills && (
                      <div>
                        <h4 className="font-medium mb-2">Skills</h4>
                        <div className="flex flex-wrap gap-1">
                          {result.original_resume.skills.map((s: string, i: number) => (
                            <Badge key={i} variant="outline">{s}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
