"use client"

import * as React from "react"
import { type ResearchPaper } from "./api-config"

type ResearchStoreType = {
  papers: ResearchPaper[]
  bookmarks: ResearchPaper[]
  addPaper: (paper: Omit<ResearchPaper, "id" | "uploadedAt">) => void
  toggleBookmark: (paper: ResearchPaper) => void
  isBookmarked: (id: string) => boolean
}

const ResearchStoreContext = React.createContext<ResearchStoreType | undefined>(undefined)

export function ResearchStoreProvider({ children }: { children: React.ReactNode }) {
  const [papers, setPapers] = React.useState<ResearchPaper[]>([])
  const [bookmarks, setBookmarks] = React.useState<ResearchPaper[]>([])
  const [isInitialized, setIsInitialized] = React.useState(false)

  // Load bookmarks from localStorage on mount
  React.useEffect(() => {
    const savedBookmarks = localStorage.getItem("research-bookmarks")
    if (savedBookmarks) {
      try {
        setBookmarks(JSON.parse(savedBookmarks))
      } catch (e) {
        console.error("Failed to parse saved bookmarks:", e)
      }
    }
    setIsInitialized(true)
  }, [])

  // Save bookmarks to localStorage on change
  React.useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("research-bookmarks", JSON.stringify(bookmarks))
    }
  }, [bookmarks, isInitialized])

  const addPaper = React.useCallback((paperData: Omit<ResearchPaper, "id" | "uploadedAt">) => {
    const newPaper: ResearchPaper = {
      ...paperData,
      id: `local-${Math.random().toString(36).substring(7)}`,
      uploadedAt: new Date().toISOString(),
    }
    setPapers((prev) => [newPaper, ...prev])
  }, [])

  const toggleBookmark = React.useCallback((paper: ResearchPaper) => {
    setBookmarks((prev) => {
      const exists = prev.find((p) => p.title === paper.title) // Use title as unique key since local IDs vary
      if (exists) {
        return prev.filter((p) => p.title !== paper.title)
      }
      return [paper, ...prev]
    })
  }, [])

  const isBookmarked = React.useCallback((title: string) => {
    return bookmarks.some((p) => p.title === title)
  }, [bookmarks])

  return (
    <ResearchStoreContext.Provider value={{ papers, bookmarks, addPaper, toggleBookmark, isBookmarked }}>
      {children}
    </ResearchStoreContext.Provider>
  )
}

export const useResearchStore = () => {
  const context = React.useContext(ResearchStoreContext)
  if (context === undefined) {
    throw new Error("useResearchStore must be used within a ResearchStoreProvider")
  }
  return context
}
