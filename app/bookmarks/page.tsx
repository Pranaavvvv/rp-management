"use client"

import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { Bookmark, FileText, Trash2, Calendar, Users, Download } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { useResearchStore } from "@/lib/research-store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/lib/api-config"

export default function BookmarksPage() {
    const { bookmarks, toggleBookmark } = useResearchStore()

    return (
        <ProtectedRoute>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="gradient-overlay">
                    <header className="flex h-16 shrink-0 items-center px-6 border-b border-border/40 sticky top-0 bg-background/50 backdrop-blur-md z-10">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-70">
                            <Bookmark className="size-3.5 text-primary" />
                            Intelligence Bookmarks
                        </div>
                    </header>

                    <main className="flex-1 p-4 md:p-8 lg:p-12">
                        <div className="max-w-6xl mx-auto space-y-8">
                            <div className="space-y-2">
                                <h1 className="text-4xl font-serif font-bold tracking-tight">Saved Intelligence</h1>
                                <p className="text-muted-foreground text-lg">
                                    Access and manage your bookmarked research papers
                                </p>
                            </div>

                            {bookmarks.length === 0 ? (
                                <Card className="glass-strong border-dashed border-2 py-20 bg-transparent">
                                    <CardContent className="flex flex-col items-center justify-center space-y-4 text-center">
                                        <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center">
                                            <Bookmark className="w-8 h-8 text-primary/40" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="text-xl font-serif font-bold">No bookmarks yet</h3>
                                            <p className="text-muted-foreground max-w-sm">
                                                Start exploring the intelligence engine and save papers you want to reference later.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid gap-6">
                                    {bookmarks.map((paper) => (
                                        <Card
                                            key={paper.title}
                                            className="glass-strong hover:border-primary/40 transition-all duration-300 group relative overflow-hidden"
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
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300"
                                                            onClick={() => window.open(`${API_BASE_URL}/uploads/${paper.fileName}`, '_blank')}
                                                            title="Download Paper"
                                                        >
                                                            <Download className="size-5" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300"
                                                            onClick={() => toggleBookmark(paper)}
                                                            title="Remove Bookmark"
                                                        >
                                                            <Trash2 className="size-5" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="space-y-2">
                                                    <h4 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] opacity-80">
                                                        Abstract
                                                    </h4>
                                                    <p className="text-sm leading-relaxed text-muted-foreground/90 font-sans line-clamp-3 group-hover:line-clamp-none transition-all duration-500">
                                                        {paper.abstract}
                                                    </p>
                                                </div>
                                                <div className="space-y-3">
                                                    <h4 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] opacity-80">
                                                        Core Contributors
                                                    </h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {paper.authors.map((author, idx) => (
                                                            <Badge key={idx} variant="outline" className="font-sans font-medium bg-primary/5 border-primary/20 text-foreground/80">
                                                                {author}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                                    <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-[0.1em] text-muted-foreground/60">
                                                        <span className="flex items-center gap-1.5 cursor-help" title="Persistent Identifier">
                                                            DOI: <span className="font-mono text-foreground/70">10.eidos/{paper.title.length}</span>
                                                        </span>
                                                        <span>
                                                            Citations: <span className="text-foreground/70">{paper.citations || 0}</span>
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
