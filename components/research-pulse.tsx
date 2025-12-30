"use client"

import { useEffect, useState } from "react"
import { TrendingUp, AlertCircle, Loader2 } from "lucide-react"
import { Area, AreaChart, XAxis, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { type ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { searchPapers, getStats } from "@/lib/api-client"

const chartConfig = {
  citations: {
    label: "Citations",
    color: "var(--primary)",
  },
  publications: {
    label: "Publications",
    color: "oklch(0.60 0.18 200)",
  },
} satisfies ChartConfig

interface ChartDataPoint {
  year: string
  citations: number
  publications: number
}

export function ResearchPulse() {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [momentum, setMomentum] = useState(0)

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch all papers to analyze publication trends
        const response = await searchPapers("research", 100)

        // Initialize years from 2019 to current year
        const currentYear = new Date().getFullYear()
        const years = Array.from({ length: currentYear - 2018 }, (_, i) => (2019 + i).toString())

        // Count publications per year (we don't have real citation data yet)
        const yearCounts = new Map<string, number>()
        years.forEach(year => yearCounts.set(year, 0))

        // For now, assign all papers to current year since we don't have upload dates
        // In a real scenario, you'd parse uploadedAt from papers
        if (response.results.length > 0) {
          const thisYear = currentYear.toString()
          yearCounts.set(thisYear, response.results.length)
        }

        // Build chart data
        const data: ChartDataPoint[] = years.map(year => ({
          year,
          publications: yearCounts.get(year) || 0,
          citations: 0, // Backend doesn't track citations yet
        }))

        setChartData(data)

        // Calculate momentum (growth from previous period)
        if (data.length >= 2) {
          const current = data[data.length - 1].publications
          const previous = data[data.length - 2].publications
          const growth = previous > 0 ? ((current - previous) / previous) * 100 : 0
          setMomentum(Math.round(growth))
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load research pulse data"
        setError(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()

    // Listen for real-time updates
    const handleUpdate = () => loadData()
    window.addEventListener("papers-updated", handleUpdate)
    return () => window.removeEventListener("papers-updated", handleUpdate)
  }, [])

  if (error) {
    return (
      <Card className="glass overflow-hidden border-none shadow-2xl">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="w-12 h-12 text-destructive mb-4" />
          <p className="text-sm text-muted-foreground">Unable to load research pulse</p>
          <p className="text-xs text-muted-foreground mt-1">Backend connection required</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass overflow-hidden border-none shadow-2xl">
      <CardHeader className="pb-0">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="font-serif text-2xl">Research Pulse</CardTitle>
            <CardDescription className="text-muted-foreground uppercase tracking-widest text-[10px] font-bold">
              Citation Velocity & Output
            </CardDescription>
          </div>
          {isLoading ? (
            <Loader2 className="size-4 animate-spin text-primary" />
          ) : (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${momentum >= 0
                ? 'bg-primary/10 text-primary border-primary/20'
                : 'bg-destructive/10 text-destructive border-destructive/20'
              }`}>
              <TrendingUp className="size-3.5" />
              {momentum >= 0 ? '+' : ''}{momentum}% Momentum
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0 pt-6">
        {isLoading ? (
          <div className="h-[240px] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : chartData.length === 0 || chartData.every(d => d.publications === 0) ? (
          <div className="h-[240px] flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm text-muted-foreground">No publication data available</p>
            <p className="text-xs text-muted-foreground mt-1">Upload papers to see trends</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[240px] w-full">
            <AreaChart data={chartData} margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCitations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="year"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
                dy={10}
              />
              <Tooltip
                content={<ChartTooltipContent indicator="dot" className="glass-strong border-primary/20 font-sans" />}
              />
              <Area
                type="monotone"
                dataKey="publications"
                stroke="var(--primary)"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorCitations)"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
