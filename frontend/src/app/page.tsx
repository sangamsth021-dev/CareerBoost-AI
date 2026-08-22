"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, BarChart3, Briefcase, FileText, CheckCircle, ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-gray-900">CareerBoost AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <h1 className="mb-6 text-5xl font-bold text-gray-900">
          Your AI Career Copilot
        </h1>
        <p className="mb-8 text-xl text-gray-600 max-w-2xl mx-auto">
          Optimize your resume for ATS, track job applications, and get personalized feedback 
          to land your dream job. Built for students and early-career professionals.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/auth/signup">
            <Button size="lg" className="gap-2">
              Start Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="mb-12 text-3xl font-bold text-center text-gray-900">
          Everything you need to get hired
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Resume Parsing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Upload your resume and we&apos;ll extract all key information automatically.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-primary mb-2" />
              <CardTitle>ATS Score</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Get your ATS compatibility score with detailed explanations and improvement tips.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Sparkles className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Smart Generator</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Generate tailored resumes optimized for specific job descriptions.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Briefcase className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Job Tracker</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Track all your applications in one place with status updates and reminders.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-6">
          <h2 className="mb-12 text-3xl font-bold text-center text-gray-900">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white mx-auto">
                1
              </div>
              <h3 className="mb-2 font-semibold">Upload Resume</h3>
              <p className="text-sm text-gray-600">Upload your PDF or DOCX resume</p>
            </div>
            <div className="text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white mx-auto">
                2
              </div>
              <h3 className="mb-2 font-semibold">Paste Job Description</h3>
              <p className="text-sm text-gray-600">Add the job you&apos;re applying for</p>
            </div>
            <div className="text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white mx-auto">
                3
              </div>
              <h3 className="mb-2 font-semibold">Get Optimized</h3>
              <p className="text-sm text-gray-600">Receive ATS score and tailored resume</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="container mx-auto px-6 text-center text-sm text-gray-600">
          <p>© 2026 CareerBoost AI. Built with ❤️ for job seekers.</p>
        </div>
      </footer>
    </div>
  )
}
