/**
 * Backend API Configuration
 * Central configuration for all backend API endpoints
 */

// Base URL for the FastAPI backend
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

// API Endpoints
export const API_ENDPOINTS = {
    upload: `${API_BASE_URL}/upload`,
    search: `${API_BASE_URL}/search`,
    stats: `${API_BASE_URL}/stats`,
    reset: `${API_BASE_URL}/reset`,
    root: `${API_BASE_URL}/`,
} as const

// TypeScript types matching backend schemas
export interface PaperMetadata {
    title: string
    authors: string | null
    abstract: string
    filename: string
}

export interface UploadResponse {
    success: boolean
    message: string
    paper_id: string | null
    metadata: PaperMetadata | null
}

export interface SearchResult {
    id: string
    title: string
    authors: string | null
    abstract: string
    filename: string
    similarity_score: number
}

export interface SearchResponse {
    query: string
    results: SearchResult[]
    total_results: number
}

export interface StatsResponse {
    total_papers: number
    status: string
}

// Frontend-specific extended types
export interface ResearchPaper {
    id: string
    title: string
    abstract: string
    authors: string[]
    fileName: string
    uploadedAt: string
    domain?: string
    citations?: number
    similarity_score?: number
}
