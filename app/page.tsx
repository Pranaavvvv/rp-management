
"use client"

import { useEffect, useState } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { Bell, SearchIcon, Sparkles, Zap, Activity } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResearchPulse } from "@/components/research-pulse"
import { ResearchDNA } from "@/components/research-dna"
import { LiveTrends } from "@/components/live-trends"
import { ProtectedRoute } from "@/components/protected-route"
import { useAuth } from "@/lib/auth-context"
import { getStats, searchPapers } from "@/lib/api-client"

export default function Page() {
  const { user } = useAuth()
  const [totalPapers, setTotalPapers] = useState(0)
  const [recentPapersCount, setRecentPapersCount] = useState(0)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const stats = await getStats()
        setTotalPapers(stats.total_papers)

        // Get recent papers (for "today" we'll just show total for now)
        // In a real scenario, you'd filter by date
        setRecentPapersCount(stats.total_papers)
      } catch (error) {
        console.error("Failed to load homepage stats:", error)
      }
    }

    loadStats()

    // Listen for updates
    const handleUpdate = () => loadStats()
    window.addEventListener("papers-updated", handleUpdate)
    return () => window.removeEventListener("papers-updated", handleUpdate)
  }, [])

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="gradient-overlay">
          <header className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-border/40 sticky top-0 bg-background/50 backdrop-blur-md z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-70">
                <Activity className="size-3.5 text-primary" />
                {user?.role === "admin" ? "Admin Dashboard" : "Admin Dashboard"}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-muted-foreground hover:text-primary transition-colors"
              >
                <SearchIcon className="size-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-muted-foreground hover:text-primary transition-colors relative"
              >
                <Bell className="size-5" />
                <span className="absolute top-2 right-2 size-2 bg-primary rounded-full border-2 border-background" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-primary/20 hover:bg-primary/10 hover:border-primary/40 rounded-full transition-all duration-300 group bg-transparent"
              >
                <Sparkles className="size-4 text-primary group-hover:animate-pulse" />
                <span className="font-serif italic font-medium">Ask Eidos</span>
              </Button>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-8 lg:p-12">
            <div className="max-w-7xl mx-auto space-y-12">
              {/* Hero Section */}
              <section className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium uppercase tracking-tighter">
                  <Zap className="size-3" />
                  Live Intelligence Engine
                </div>
                <h1 className="text-5xl lg:text-6xl font-serif font-bold tracking-tight text-pretty leading-[1.1]">
                  Good evening, <span className="text-primary italic">{user?.name?.split(" ")[0] || "Researcher"}</span>.
                  <br />
                  {user?.role === "admin" ? (
                    <>
                      Manage your{" "}
                      <span className="underline decoration-primary/30 decoration-2 underline-offset-8">
                        research ecosystem
                      </span>
                      .
                    </>
                  ) : (
                    <>
                      The research landscape is{" "}
                      <span className="underline decoration-primary/30 decoration-2 underline-offset-8">
                        evolving
                      </span>
                      .
                    </>
                  )}
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed">
                  {user?.role === "admin" ? (
                    <>
                      System overview showing <span className="text-primary font-bold">{totalPapers} active publications</span>,
                      research domain distribution, and trending topics.
                    </>
                  ) : (
                    <>
                      Discover insights from <span className="text-primary font-bold">{totalPapers} research papers</span>.
                      Explore semantic connections and trending topics in your field.
                    </>
                  )}
                </p>
              </section>

              {/* Intelligence Modules */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="lg:col-span-2">
                  <ResearchPulse />
                </div>
                <div className="lg:col-span-1">
                  <ResearchDNA />
                </div>
                <div className="lg:col-span-1">
                  <LiveTrends />
                </div>

                {/* Quick Intelligence Snippet */}
                <div className="lg:col-span-2 glass p-8 rounded-2xl flex flex-col justify-center border-none shadow-xl bg-gradient-to-r from-primary/10 to-transparent">
                  <div className="flex items-start gap-6">
                    <div className="p-4 rounded-2xl bg-primary/20 text-primary">
                      <Sparkles className="size-8" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-serif text-2xl font-bold">
                        {user?.role === "admin" ? "System Alert" : "Semantic Alert"}
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {user?.role === "admin" ? (
                          totalPapers > 0 ? (
                            <>
                              Database contains <span className="text-primary font-bold">{totalPapers} research papers</span>.
                              System is operational and ready for semantic search queries.
                            </>
                          ) : (
                            <>
                              No papers in the database yet. Upload research papers to enable semantic discovery features.
                            </>
                          )
                        ) : (
                          totalPapers > 0 ? (
                            <>
                              Explore <span className="text-primary font-bold">{totalPapers} research papers</span> in the database.
                              Use semantic search to discover relevant papers and identify trending topics.
                            </>
                          ) : (
                            <>
                              The research repository is currently empty. Check back soon for new publications.
                            </>
                          )
                        )}
                      </p>
                      <div className="pt-2 flex gap-4">
                        <Button variant="link" className="p-0 text-primary font-serif italic h-auto">
                          {user?.role === "admin" ? "View Details" : "Analyze Connection"}
                        </Button>
                        <Button variant="link" className="p-0 text-muted-foreground font-serif italic h-auto">
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
