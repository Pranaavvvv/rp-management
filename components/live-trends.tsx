"use client"

import { useEffect, useState } from "react"
import { Zap, ArrowUpRight, Flame, Loader2, AlertCircle } from "lucide-react"
import { searchPapers } from "@/lib/api-client"

interface Trend {
  topic: string
  momentum: string
  papers: number
}

// Common research topics to track
const TRENDING_TOPICS = [
  ["LLM", "Large Language Model", "GPT", "Transformer"],
  ["Retrieval Augmented Generation", "RAG", "Vector Database"],
  ["Privacy", "Federated Learning", "Differential Privacy"],
  ["Blockchain", "Distributed Ledger", "Smart Contract"],
  ["Computer Vision", "Image Recognition", "CNN"],
  ["Reinforcement Learning", "Deep Q", "Policy Gradient"],
]

export function LiveTrends() {
  const [trends, setTrends] = useState<Trend[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const detectTrends = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch all papers
        const response = await searchPapers("research", 100)

        if (response.results.length === 0) {
          setTrends([])
          setIsLoading(false)
          return
        }

        // Count occurrences of trending topics
        const topicCounts = new Map<string, number>()

        TRENDING_TOPICS.forEach(keywords => {
          const topicName = keywords[0]
          let count = 0

          response.results.forEach(paper => {
            const text = `${paper.title} ${paper.abstract}`.toLowerCase()
            const hasMatch = keywords.some(keyword => text.includes(keyword.toLowerCase()))
            if (hasMatch) count++
          })

          if (count > 0) {
            topicCounts.set(topicName, count)
          }
        })

        // Sort by count and take top 3
        const sortedTrends = Array.from(topicCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([topic, papers]) => {
            // Calculate momentum based on paper count
            const percentage = Math.round((papers / response.results.length) * 100)
            return {
              topic,
              momentum: `+${percentage}%`,
              papers,
            }
          })

        // If no trends detected, show generic topics with 0 papers
        if (sortedTrends.length === 0) {
          setTrends([
            { topic: "Machine Learning", momentum: "+0%", papers: 0 },
            { topic: "Data Science", momentum: "+0%", papers: 0 },
            { topic: "Software Engineering", momentum: "+0%", papers: 0 },
          ])
        } else {
          setTrends(sortedTrends)
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to detect trends"
        setError(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }

    detectTrends()

    // Listen for updates
    const handleUpdate = () => detectTrends()
    window.addEventListener("papers-updated", handleUpdate)
    return () => window.removeEventListener("papers-updated", handleUpdate)
  }, [])

  if (error) {
    return (
      <div className="glass p-6 rounded-2xl border-none shadow-2xl h-full flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <p className="text-sm text-muted-foreground">Unable to detect trends</p>
          <p className="text-xs text-muted-foreground mt-1">Backend connection required</p>
        </div>
      </div>
    )
  }

  return (
    <div className="glass p-6 rounded-2xl border-none shadow-2xl h-full flex flex-col bg-gradient-to-br from-card to-card/50">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <h3 className="font-serif text-2xl font-bold">Live Trends</h3>
          <p className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">Rising Momentum in IT</p>
        </div>
        {isLoading ? (
          <Loader2 className="size-5 animate-spin text-primary" />
        ) : (
          <Flame className="size-5 text-primary animate-pulse" />
        )}
      </div>

      <div className="space-y-4 flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : trends.length === 0 || trends.every(t => t.papers === 0) ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-muted-foreground">No trending topics detected</p>
            <p className="text-xs text-muted-foreground mt-1">Upload papers to see trends</p>
          </div>
        ) : (
          trends.map((trend) => (
            <div
              key={trend.topic}
              className="group flex items-center justify-between p-4 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all duration-300 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="font-medium text-sm group-hover:text-primary transition-colors">{trend.topic}</div>
                <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                  {trend.papers} Recent Publications
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-serif italic text-primary font-bold">{trend.momentum}</span>
                <ArrowUpRight className="size-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))
        )}
      </div>

      <button className="mt-8 w-full py-3 rounded-xl border border-primary/20 text-xs font-serif italic font-medium hover:bg-primary/10 transition-colors flex items-center justify-center gap-2 group">
        Explore Trend Matrix
        <Zap className="size-3 group-hover:scale-125 transition-transform" />
      </button>
    </div>
  )
}
