"use client"

import { useEffect, useState } from "react"
import { BrainCircuit, Fingerprint, Loader2, AlertCircle } from "lucide-react"
import { searchPapers } from "@/lib/api-client"

interface DnaSector {
  label: string
  value: number
  color: string
}

const DOMAIN_KEYWORDS = {
  "Machine Learning": ["machine learning", "neural network", "deep learning", "ai", "artificial intelligence", "ml"],
  "Distributed Systems": ["distributed", "cloud", "microservices", "scalability", "consensus", "blockchain"],
  "Security": ["security", "cryptography", "privacy", "authentication", "encryption", "vulnerability"],
  "Natural Language": ["nlp", "natural language", "text processing", "language model", "sentiment"],
  "Data Science": ["data", "analytics", "statistics", "visualization", "big data", "mining"],
}

const COLORS = [
  "var(--primary)",
  "oklch(0.60 0.18 200)",
  "oklch(0.65 0.16 140)",
  "oklch(0.70 0.18 350)",
  "oklch(0.75 0.15 280)",
]

export function ResearchDNA() {
  const [dnaSectors, setDnaSectors] = useState<DnaSector[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [insight, setInsight] = useState("Analyzing your research patterns...")

  useEffect(() => {
    const analyzeDomains = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch all papers to analyze domains
        const response = await searchPapers("research", 100)

        if (response.results.length === 0) {
          setDnaSectors([])
          setInsight("Upload papers to discover your research DNA")
          setIsLoading(false)
          return
        }

        // Count domain matches across all papers
        const domainCounts = new Map<string, number>()
        Object.keys(DOMAIN_KEYWORDS).forEach(domain => domainCounts.set(domain, 0))

        response.results.forEach(paper => {
          const text = `${paper.title} ${paper.abstract}`.toLowerCase()

          Object.entries(DOMAIN_KEYWORDS).forEach(([domain, keywords]) => {
            const matches = keywords.filter(keyword => text.includes(keyword))
            if (matches.length > 0) {
              domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1)
            }
          })
        })

        // Calculate percentages
        const totalMatches = Array.from(domainCounts.values()).reduce((sum, count) => sum + count, 0)

        const sectors: DnaSector[] = Array.from(domainCounts.entries())
          .map(([label, count], index) => ({
            label,
            value: totalMatches > 0 ? Math.round((count / totalMatches) * 100) : 0,
            color: COLORS[index % COLORS.length],
          }))
          .filter(sector => sector.value > 0)
          .sort((a, b) => b.value - a.value)
          .slice(0, 5) // Top 5 domains

        // If no domains detected, show distribution anyway
        if (sectors.length === 0) {
          const defaultSectors = Object.keys(DOMAIN_KEYWORDS).slice(0, 4).map((label, index) => ({
            label,
            value: 0,
            color: COLORS[index],
          }))
          setDnaSectors(defaultSectors)
        } else {
          setDnaSectors(sectors)
        }

        // Generate insight based on top domain
        if (sectors.length > 0) {
          const topDomain = sectors[0].label
          setInsight(`Your work is strongly focused on ${topDomain}`)
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to analyze research DNA"
        setError(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }

    analyzeDomains()

    // Listen for updates
    const handleUpdate = () => analyzeDomains()
    window.addEventListener("papers-updated", handleUpdate)
    return () => window.removeEventListener("papers-updated", handleUpdate)
  }, [])

  if (error) {
    return (
      <div className="glass p-6 rounded-2xl relative overflow-hidden border-none shadow-2xl h-full flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <p className="text-sm text-muted-foreground">Unable to analyze research DNA</p>
          <p className="text-xs text-muted-foreground mt-1">Backend connection required</p>
        </div>
      </div>
    )
  }

  return (
    <div className="glass p-6 rounded-2xl relative overflow-hidden group border-none shadow-2xl h-full flex flex-col">
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
        <Fingerprint className="size-32 text-primary" />
      </div>

      <div className="space-y-1 mb-8 relative">
        <h3 className="font-serif text-2xl font-bold">Research DNA</h3>
        <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">
          Domain Specialization Map
        </p>
      </div>

      <div className="flex-1 space-y-6 relative">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : dnaSectors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-muted-foreground">No domain data available</p>
            <p className="text-xs text-muted-foreground mt-1">Upload papers to see distribution</p>
          </div>
        ) : (
          dnaSectors.map((sector) => (
            <div key={sector.label} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium tracking-tight">
                <span className="text-foreground/80">{sector.label}</span>
                <span className="text-primary font-serif italic">{sector.value}% match</span>
              </div>
              <div className="h-1.5 w-full bg-secondary/50 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${sector.value}%`,
                    backgroundColor: sector.color,
                    boxShadow: `0 0 10px ${sector.color}40`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-8 pt-4 border-t border-border/40 relative">
        <div className="flex items-center gap-3 text-xs text-muted-foreground italic font-medium">
          <BrainCircuit className="size-4 text-primary" />
          {isLoading ? (
            <span className="animate-pulse">Analyzing...</span>
          ) : (
            <span>AI Insight: "{insight}"</span>
          )}
        </div>
      </div>
    </div>
  )
}
