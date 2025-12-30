"use client"

import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { BookOpen, Calendar, Users, FileText, Bookmark, Download, Trash2, Loader2 } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { useAuth } from "@/lib/auth-context"
import { useResearchStore } from "@/lib/research-store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { searchPapers, deletePaper } from "@/lib/api-client"
import { API_BASE_URL } from "@/lib/api-config"
import type { ResearchPaper } from "@/lib/api-config"
import { toast } from "sonner" // Assuming sonner is installed or use alert

export default function PublicationsPage() {
  const { user } = useAuth()
  const { toggleBookmark, isBookmarked } = useResearchStore()
  const [papers, setPapers] = useState<ResearchPaper[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    loadPapers()

    // Listen for real-time updates from admin uploads
    const handleUpdate = () => {
      console.log("[v0] Papers updated, reloading...")
      loadPapers()
    }

    window.addEventListener("papers-updated", handleUpdate)
    return () => window.removeEventListener("papers-updated", handleUpdate)
  }, [])

  const loadPapers = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Fetch papers from backend API using a broad search
      const response = await searchPapers("", 100) // Get up to 100 papers

      // Transform backend results to frontend format
      const transformedPapers: ResearchPaper[] = response.results.map((result, index) => ({
        id: result.id || `temp-${Date.now()}-${index}`, // Use real ID or fallback unique with index
        title: result.title,
        abstract: result.abstract,
        authors: result.authors ? result.authors.split(",").map((a) => a.trim()) : [],
        fileName: result.filename,
        uploadedAt: new Date().toISOString(), // Backend doesn't store upload date yet
        domain: "Research", // Backend doesn't store domain yet
        citations: 0, // Backend doesn't track citations yet
        similarity_score: result.similarity_score,
      }))

      setPapers(transformedPapers)
    } catch (err) {
      // Error handling logic
      let errorMessage = "Failed to load papers"
      if (err instanceof Error) errorMessage = err.message
      setError(errorMessage)
      console.error("Failed to load papers:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (paperId: string, event: React.MouseEvent) => {
    event.stopPropagation() // Prevent card click
    if (!confirm("Are you sure you want to delete this paper? This action cannot be undone.")) return

    setDeletingId(paperId)
    try {
      await deletePaper(paperId)
      // Optimistic update
      setPapers(prev => prev.filter(p => p.id !== paperId))
      // Use window.alert for now if toast is not configured, or console
      console.log("Paper deleted successfully")
    } catch (err) {
      console.error("Failed to delete paper:", err)
      alert("Failed to delete paper")
    } finally {
      setDeletingId(null)
    }
  }

  // ... rest of the component ...

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="gradient-overlay">
          <header className="flex h-16 shrink-0 items-center px-6 border-b border-border/40 sticky top-0 bg-background/50 backdrop-blur-md z-10">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-70">
              <BookOpen className="size-3.5 text-primary" />
              Research Repository
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-8 lg:p-12">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="space-y-2">
                <h1 className="text-4xl font-serif font-bold">Research Publications</h1>
                <p className="text-muted-foreground text-lg">
                  {user?.role === "admin"
                    ? "Manage and oversee all research papers in the system"
                    : "Explore the latest research papers uploaded by faculty"}
                </p>
              </div>

              {error && (
                <Card className="glass-strong border-destructive/50">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-destructive" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Error Loading Papers</h3>
                    <p className="text-sm text-muted-foreground text-center max-w-sm mb-4">{error}</p>
                    <p className="text-xs text-muted-foreground">
                      Make sure the backend server is running at http://localhost:8000
                    </p>
                  </CardContent>
                </Card>
              )}

              {isLoading && !error && (
                <Card className="glass-strong">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse">
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Loading Papers...</h3>
                    <p className="text-sm text-muted-foreground">Fetching from database</p>
                  </CardContent>
                </Card>
              )}

              {!isLoading && !error && papers.length === 0 ? (
                <Card className="glass-strong">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No Papers Yet</h3>
                    <p className="text-sm text-muted-foreground text-center max-w-sm">
                      {user?.role === "admin"
                        ? "Upload your first research paper to get started"
                        : "Check back soon for new research papers"}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {papers.map((paper: ResearchPaper) => (
                    <Card
                      key={paper.id}
                      className="glass-strong hover:border-primary/40 transition-all duration-300 group relative"
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-2 flex-1">
                            <CardTitle className="text-2xl font-serif group-hover:text-primary transition-colors pr-10">
                              {paper.title}
                            </CardTitle>
                            <CardDescription className="flex flex-wrap items-center gap-3 text-sm">
                              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                                <Calendar className="w-3.5 h-3.5 text-primary" />
                                {new Date(paper.uploadedAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                                <Users className="w-3.5 h-3.5 text-primary" />
                                {paper.authors.length} {paper.authors.length === 1 ? "Author" : "Authors"}
                              </span>
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2 absolute top-4 right-4">
                            {user?.role === "admin" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300"
                                onClick={(e) => handleDelete(paper.id, e)}
                                disabled={deletingId === paper.id}
                              >
                                {deletingId === paper.id ? (
                                  <Loader2 className="size-5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-5" />
                                )}
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className={`rounded-full transition-all duration-300 ${isBookmarked(paper.title)
                                ? "text-primary bg-primary/10 scale-110"
                                : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                                }`}
                              onClick={() => toggleBookmark(paper)}
                            >
                              <Bookmark className={`size-5 ${isBookmarked(paper.title) ? "fill-current" : ""}`} />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] opacity-80">
                            Abstract Summary
                          </h4>
                          <p className="text-sm leading-relaxed text-muted-foreground/90 font-sans">
                            {paper.abstract}
                          </p>
                        </div>
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] opacity-80">
                            Knowledge Contributors
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {paper.authors.map((author: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="font-sans font-medium bg-primary/5 border-primary/20">
                                {author}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-[0.1em] text-muted-foreground/60">
                            <span>
                              File: <span className="font-mono text-foreground/70">{paper.fileName}</span>
                            </span>
                            <span>
                              Impact: <span className="text-foreground/70">{paper.citations || 0}</span>
                            </span>
                          </div>
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[10px] uppercase tracking-widest font-bold">
                            {paper.domain || "Research"}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
