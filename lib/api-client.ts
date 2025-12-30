/**
 * API Client for Backend Communication
 * Handles all HTTP requests to the FastAPI backend
 */

import { API_ENDPOINTS, type UploadResponse, type SearchResponse, type StatsResponse } from "./api-config"

export class APIError extends Error {
    constructor(
        message: string,
        public statusCode?: number,
        public details?: any,
    ) {
        super(message)
        this.name = "APIError"
    }

    // Override toString to properly display error details
    toString(): string {
        if (this.details) {
            if (typeof this.details === 'string') {
                return `${this.name}: ${this.message} - ${this.details}`
            }
            if (this.details.detail) {
                return `${this.name}: ${this.details.detail}`
            }
            try {
                return `${this.name}: ${this.message} - ${JSON.stringify(this.details)}`
            } catch {
                return `${this.name}: ${this.message}`
            }
        }
        return `${this.name}: ${this.message}`
    }
}

/**
 * Upload a PDF research paper to the backend
 * @param file - PDF file to upload
 * @returns Upload response with extracted metadata
 */
export async function uploadPaper(file: File): Promise<UploadResponse> {
    try {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch(API_ENDPOINTS.upload, {
            method: "POST",
            body: formData,
        })

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: "Upload failed" }))
            throw new APIError(error.detail || `Upload failed with status ${response.status}`, response.status, error)
        }

        return await response.json()
    } catch (error) {
        if (error instanceof APIError) {
            throw error
        }
        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new APIError("Backend server is not running. Please start the server at http://localhost:8000")
        }
        throw new APIError("Failed to upload paper. Please try again.", undefined, error)
    }
}

/**
 * Search for research papers using natural language
 * @param query - Search query string
 * @param topK - Number of results to return (default: 5)
 * @returns Search results with similarity scores
 */
export async function searchPapers(query: string = "", topK: number = 20): Promise<SearchResponse> {
    try {
        // Ensure we always have a valid query string
        const searchQuery = query?.trim() || "research"

        const params = new URLSearchParams({
            q: searchQuery,
            top_k: topK.toString(),
        })

        const response = await fetch(`${API_ENDPOINTS.search}?${params}`)

        if (!response.ok) {
            let errorDetail = `Search failed with status ${response.status}`
            try {
                const error = await response.json()
                if (error.detail) {
                    errorDetail = error.detail
                } else if (typeof error === 'string') {
                    errorDetail = error
                } else {
                    errorDetail = JSON.stringify(error)
                }
            } catch {
                // If JSON parsing fails, use status text
                errorDetail = response.statusText || errorDetail
            }
            throw new APIError(errorDetail, response.status)
        }

        return await response.json()
    } catch (error) {
        if (error instanceof APIError) {
            throw error
        }
        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new APIError("Backend server is not running. Please start the server at http://localhost:8000")
        }
        throw new APIError("Failed to search papers. Please try again.", undefined, error)
    }
}

/**
 * Get database statistics
 * @returns Statistics including total paper count
 */
export async function getStats(): Promise<StatsResponse> {
    try {
        const response = await fetch(API_ENDPOINTS.stats)

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: "Failed to fetch stats" }))
            throw new APIError(
                error.detail || `Failed to fetch stats with status ${response.status}`,
                response.status,
                error,
            )
        }

        return await response.json()
    } catch (error) {
        if (error instanceof APIError) {
            throw error
        }
        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new APIError("Backend server is not running. Please start the server at http://localhost:8000")
        }
        throw new APIError("Failed to fetch statistics. Please try again.", undefined, error)
    }
}

/**
 * Delete a research paper by ID
 * @param paperId - ID of the paper to delete
 */
export async function deletePaper(paperId: string): Promise<void> {
    try {
        // Remove trailing slash from root if present to avoid double slash, although usually fine
        const baseUrl = API_ENDPOINTS.root.endsWith('/') ? API_ENDPOINTS.root.slice(0, -1) : API_ENDPOINTS.root
        const response = await fetch(`${baseUrl}/papers/${paperId}`, {
            method: "DELETE",
        })

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: "Delete failed" }))
            throw new APIError(error.detail || `Delete failed with status ${response.status}`, response.status, error)
        }
    } catch (error) {
        if (error instanceof APIError) {
            throw error
        }
        if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new APIError("Backend server is not running. Please start the server at http://localhost:8000")
        }
        throw new APIError("Failed to delete paper. Please try again.", undefined, error)
    }
}

/**
 * Check if the backend server is running
 * @returns true if server is accessible, false otherwise
 */
export async function checkServerHealth(): Promise<boolean> {
    try {
        const response = await fetch(API_ENDPOINTS.root, {
            method: "GET",
        })
        return response.ok
    } catch {
        return false
    }
}
