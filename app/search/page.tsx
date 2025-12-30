"use client"

import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { SearchIcon, Sparkles, Command, Users, BrainCircuit, Quote, Activity, ChevronRight, Loader2, AlertCircle, Calendar, Bookmark, Download } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { useResearchStore } from "@/lib/research-store"
import { searchPapers } from "@/lib/api-client"
import { type ResearchPaper, API_BASE_URL } from "@/lib/api-config"

const suggestions = [
  "machine learning deep learning",
  "distributed systems cloud computing",
  "natural language processing",
  "computer vision image recognition",
]

export default function SearchPage() {
  const { user } = useAuth()
  const { toggleBookmark, isBookmarked } = useResearchStore()
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [results, setResults] = useState<ResearchPaper[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  // Debounce the query input (500ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 500)

    return () => clearTimeout(timer)
  }, [query])

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length > 0) {
      performSearch(debouncedQuery)
    } else {
      setResults([])
      setHasSearched(false)
    }
  }, [debouncedQuery])

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setError(null)
    setHasSearched(true)

    try {
      const response = await searchPapers(searchQuery, 100)

      const transformed: ResearchPaper[] = response.results.map((r, i) => ({
        id: `search-${i}-${Date.now()}`,
        title: r.title,
        abstract: r.abstract,
        authors: r.authors ? r.authors.split(",").map(a => a.trim()) : [],
        fileName: r.filename,
        uploadedAt: new Date().toISOString(),
        similarity_score: r.similarity_score,
        domain: "Research"
      }))

      setResults(transformed)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Search failed"
      setError(errorMessage)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearch = () => {
    if (query.trim()) {
      performSearch(query)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="gradient-overlay">
        <header className="flex h-16 shrink-0 items-center px-6 border-b border-border/40 sticky top-0 bg-background/50 backdrop-blur-md z-10">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-70">
            <SearchIcon className="size-3.5 text-primary" />
            Semantic Discovery
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="max-w-4xl mx-auto space-y-16">
            <section className="space-y-8 py-12">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] text-primary font-bold uppercase tracking-widest">
                  <Command className="size-3" />
                  NLP-Powered Engine
                </div>
                <h1 className="text-4xl lg:text-5xl font-serif font-bold tracking-tight">
                  What are you <span className="text-primary italic">seeking</span> today?
                </h1>
              </div>

              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-[2rem] blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
                <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-primary/20 rounded-[1.5rem] shadow-2xl p-2 focus-within:ring-2 ring-primary/20 transition-all duration-300">
                  <SearchIcon className="ml-4 size-6 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Describe your research query in natural language..."
                    className="flex-1 bg-transparent border-none text-xl h-16 focus-visible:ring-0 placeholder:italic placeholder:text-muted-foreground/50 font-serif"
                  />
                  <div className="flex items-center gap-2 mr-2">
                    <kbd className="hidden sm:inline-flex h-8 select-none items-center gap-1 rounded border border-border bg-muted px-2 font-mono text-[10px] font-medium opacity-100">
                      <span className="text-xs">⏎</span>
                    </kbd>
                    <Button
                      className="rounded-xl h-12 px-6 gap-2 bg-primary text-primary-foreground hover:opacity-90 transition-all"
                      onClick={handleSearch}
                      disabled={!query.trim() || isSearching}
                    >
                      {isSearching ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Searching
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-4" />
                          Discover
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {suggestions.map((hint) => (
                  <button
                    key={hint}
                    onClick={() => setQuery(hint)}
                    className="px-4 py-2 rounded-full glass hover:bg-primary/10 border-primary/10 hover:border-primary/30 text-xs text-muted-foreground hover:text-primary transition-all duration-300 font-serif italic"
                  >
                    "{hint}"
                  </button>
                ))}
              </div>
            </section>

            {hasSearched && (
              <section className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-center justify-between border-b border-border/40 pb-4">
                  <h2 className="font-serif text-2xl font-bold flex items-center gap-3">
                    Knowledge Synthesis
                    {!isSearching && (
                      <Badge
                        variant="outline"
                        className="font-sans font-medium text-[10px] uppercase tracking-wider bg-primary/5 border-primary/20 text-primary"
                      >
                        {results.length} Matches found
                      </Badge>
                    )}
                  </h2>
                </div>

                {isSearching ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                    <p className="text-sm text-muted-foreground">Searching research database...</p>
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <AlertCircle className="w-12 h-12 text-destructive mb-4" />
                    <p className="text-sm text-muted-foreground mb-2">{error}</p>
                    <p className="text-xs text-muted-foreground text-center">Make sure the backend server is running</p>
                  </div>
                ) : results.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <SearchIcon className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
                    <p className="text-sm text-muted-foreground mb-2">No results found</p>
                    <p className="text-xs text-muted-foreground">Try different keywords or upload more papers</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {results.map((result: ResearchPaper) => (
                      <Card key={result.id} className="glass-strong border-none shadow-xl hover:bg-white/5 transition-all duration-300 group relative">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start gap-4">
                            <div className="space-y-1 flex-1">
                              <CardTitle className="text-xl font-serif group-hover:text-primary transition-colors pr-10">
                                {result.title}
                              </CardTitle>
                              <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                                <span className="flex items-center gap-1">
                                  <Users className="size-3" />
                                  {result.authors.length > 0 ? result.authors.join(", ") : "Institutional Research"}
                                </span>
                                {result.similarity_score && (
                                  <span className="text-primary/60">
                                    Match: {Math.round(result.similarity_score * 100)}%
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 absolute top-4 right-4">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300"
                                onClick={() => window.open(`${API_BASE_URL}/uploads/${result.fileName}`, '_blank')}
                                title="Download Paper"
                              >
                                <Download className="size-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-full transition-all duration-300 ${isBookmarked(result.title)
                                  ? "text-primary bg-primary/10 scale-110"
                                  : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                                  }`}
                                onClick={() => toggleBookmark(result)}
                              >
                                <Bookmark className={`size-5 ${isBookmarked(result.title) ? "fill-current" : ""}`} />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3 group-hover:line-clamp-none transition-all duration-500 leading-relaxed italic font-serif">
                            "{result.abstract}"
                          </p>
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[9px] uppercase tracking-tighter">
                              Semantic Intelligence Result
                            </Badge>
                            <span className="text-[10px] text-muted-foreground font-mono opacity-50">
                              {result.fileName}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
