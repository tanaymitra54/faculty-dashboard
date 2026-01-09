// Use relative URLs to leverage Next.js rewrites configured in next.config.ts
// All API requests will be proxied from /api/* to http://localhost:5001/api/*

export interface QRSession {
    sessionId: string;
    qrToken: string;
    qrCodeDataUrl: string;
    expiresAt: string;
    expiresIn: number;
}

export interface AttendanceRecord {
    id: string;
    studentId: string;
    studentName: string;
    classId: string;
    className: string;
    timestamp: string;
    verified: boolean;
}

export interface ClassData {
    id: string;
    name: string;
    facultyId: string;
    students: string[];
}

export interface StudentStats {
    studentId: string;
    attended: number;
    totalClasses: number;
    percentage: number;
    isBelowThreshold: boolean;
}

export interface ClassStats {
    classId: string;
    className: string;
    totalClasses: number;
    totalStudents: number;
    studentStats: StudentStats[];
}

export interface TrendData {
    date: string;
    present: number;
    absent: number;
    percentage: number;
}

class ApiClient {
    private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
        // Always use relative URLs to leverage Next.js rewrites
        // This works for both client and server-side when rewrites are configured
        const url = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options?.headers,
                },
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`API Error: ${response.status} - ${errorText}`);
                throw new Error(errorText || `API request failed with status ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error(`Fetch error for ${url}:`, error);
            if (error instanceof TypeError && error.message === 'Failed to fetch') {
                throw new Error(`Cannot connect to API server. Make sure:\n1. Backend is running at http://localhost:5001\n2. Next.js rewrite is configured in next.config.ts`);
            }
            throw error;
        }
    }

    // Session endpoints
    async startSession(classId: string): Promise<{ success: boolean; session: QRSession; className: string }> {
        return this.request('/api/session/start', {
            method: 'POST',
            body: JSON.stringify({ classId }),
        });
    }

    async refreshQRCode(classId: string): Promise<{ success: boolean; session: QRSession }> {
        return this.request('/api/session/refresh', {
            method: 'POST',
            body: JSON.stringify({ classId }),
        });
    }

    async stopSession(sessionId: string): Promise<{ success: boolean }> {
        return this.request('/api/session/stop', {
            method: 'POST',
            body: JSON.stringify({ sessionId }),
        });
    }

    // Class endpoints
    async getClasses(): Promise<{ success: boolean; classes: ClassData[] }> {
        return this.request('/api/classes');
    }

    async getClass(classId: string): Promise<{ success: boolean; class: ClassData }> {
        return this.request(`/api/classes/${classId}`);
    }

    async createClass(data: { name: string; students?: string[] }): Promise<{ success: boolean; class: ClassData }> {
        return this.request('/api/classes', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Attendance endpoints
    async getClassAttendance(classId: string, date?: string): Promise<{ success: boolean; count: number; records: AttendanceRecord[] }> {
        const query = date ? `?date=${date}` : '';
        return this.request(`/api/attendance/class/${classId}${query}`);
    }

    // Analytics endpoints
    async getDashboardStats(): Promise<{ success: boolean; stats: { totalClasses: number; totalStudents: number; totalAttendanceRecords: number; todayAttendance: number } }> {
        return this.request('/api/analytics/dashboard');
    }

    async getClassStatistics(classId: string): Promise<{ success: boolean; stats: ClassStats }> {
        return this.request(`/api/analytics/class/${classId}`);
    }

    async getAttendanceTrends(classId: string, days?: number): Promise<{ success: boolean; trends: TrendData[] }> {
        const query = days ? `?days=${days}` : '';
        return this.request(`/api/analytics/class/${classId}/trends${query}`);
    }

    async getFlaggedStudents(classId?: string): Promise<{ success: boolean; threshold: number; count: number; students: (StudentStats & { classId: string; className: string })[] }> {
        const query = classId ? `?classId=${classId}` : '';
        return this.request(`/api/analytics/flagged${query}`);
    }
}

export const api = new ApiClient();
