"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { analysisApi, resumeApi } from "@/lib/api"
import { useAuthStore } from "@/stores/authStore"
import { getScoreColor } from "@/lib/utils"
import { BarChart3, AlertCircle, CheckCircle, Target, Zap } from "lucide-react"
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts"

interface Resume {
  id: number
  file_name: string
}

interface AnalysisResult {
  id: number
  ats_score: number
  missing_keywords: string[]
  suggestions: string[]
  summary: string
  section_scores: {
    skills_match: number
    experience_relevance: number
    education_fit: number
    keyword_coverage: number
    overall_quality: number
  }
}

export default function AnalysisPage() {
  const { token } = useAuthStore()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null)
  const [jdText, setJdText] = useState("")
  const [company, setCompany] = useState("")
  const [role, setRole] = useState("")
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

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

  const handleAnalyze = async () => {
    if (!selectedResumeId || !jdText.trim()) {
      setError("Please select a resume and enter a job description")
      return
    }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      const data = await analysisApi.analyze(
        {
          resume_id: selectedResumeId,
          jd_text: jdText,
          company: company || undefined,
          role: role || undefined,
        },
        token!
      )
      setResult(data as AnalysisResult)
    } catch (err: any) {
      setError(err.message || "Analysis failed")
    } finally {
      setLoading(false)
    }
  }

  const radarData = result
    ? [
        { subject: "Skills", value: result.section_scores.skills_match },
        { subject: "Experience", value: result.section_scores.experience_relevance },
        { subject: "Education", value: result.section_scores.education_fit },
        { subject: "Keywords", value: result.section_scores.keyword_coverage },
        { subject: "Quality", value: result.section_scores.overall_quality },
      ]
    : []

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">ATS Analysis</h1>
          <p className="text-muted-foreground">Analyze your resume against a job description</p>
        </div>

        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Analyze Resume</CardTitle>
            <CardDescription>Select your resume and paste the job description</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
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
                <Label htmlFor="company">Company (optional)</Label>
                <Input
                  id="company"
                  placeholder="e.g., Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role (optional)</Label>
              <Input
                id="role"
                placeholder="e.g., Software Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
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

            <Button onClick={handleAnalyze} disabled={loading} className="gap-2">
              <BarChart3 className="h-4 w-4" />
              {loading ? "Analyzing..." : "Analyze Resume"}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Score Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-6">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-primary">
                    <span className={`text-3xl font-bold ${getScoreColor(result.ats_score)}`}>
                      {result.ats_score}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">ATS Match Score</h3>
                    <p className="text-muted-foreground">{result.summary}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Radar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Section Scores</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} />
                      <Radar
                        name="Score"
                        dataKey="value"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.5}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Missing Keywords */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Missing Keywords
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {result.missing_keywords.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {result.missing_keywords.map((keyword, i) => (
                        <Badge key={i} variant="destructive">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Great! No critical keywords missing.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Improvement Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.suggestions.map((suggestion, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
