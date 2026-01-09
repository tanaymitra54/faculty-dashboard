'use client';

import React, { useEffect, useState } from 'react';
import { api, ClassStats, TrendData, StudentStats } from '@/lib/api';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from 'recharts';

export default function AnalyticsPage() {
    const [classes, setClasses] = useState<any[]>([]);
    const [selectedClassId, setSelectedClassId] = useState<string>('');
    const [stats, setStats] = useState<ClassStats | null>(null);
    const [trends, setTrends] = useState<TrendData[]>([]);
    const [flagged, setFlagged] = useState<StudentStats[]>([]);
    const [loading, setLoading] = useState(true);

    // Load classes initially
    useEffect(() => {
        api.getClasses().then((res) => {
            if (res.success) {
                setClasses(res.classes);
                if (res.classes.length > 0) {
                    setSelectedClassId(res.classes[0].id);
                }
            }
            setLoading(false);
        });
    }, []);

    // Load data when class selection changes
    useEffect(() => {
        if (!selectedClassId) return;

        const fetchData = async () => {
            try {
                const [statsRes, trendsRes] = await Promise.all([
                    api.getClassStatistics(selectedClassId),
                    api.getAttendanceTrends(selectedClassId),
                ]);

                if (statsRes.success) {
                    setStats(statsRes.stats);
                    setFlagged(statsRes.stats.studentStats.filter((s) => s.isBelowThreshold));
                }
                if (trendsRes.success) setTrends(trendsRes.trends);
            } catch (err) {
                console.error('Error fetching analytics:', err);
            }
        };

        fetchData();
    }, [selectedClassId]);

    if (loading) return <div className="p-8 text-center">Loading analytics...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name}
                                </option>
                            ))}
                        </select>
                        <a href="/" className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                            Back to Home
                        </a>
                    </div>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-sm text-gray-500 font-medium">Total Classes Held</p>
                        <p className="text-3xl font-bold text-gray-900">{stats?.totalClasses || 0}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-sm text-gray-500 font-medium">Enrolled Students</p>
                        <p className="text-3xl font-bold text-gray-900">{stats?.totalStudents || 0}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-sm text-gray-500 font-medium">Flagged Students (&lt;75%)</p>
                        <p className="text-3xl font-bold text-red-600">{flagged.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow">
                        <p className="text-sm text-gray-500 font-medium">Avg. Attendance</p>
                        <p className="text-3xl font-bold text-blue-600">
                            {stats?.studentStats.length
                                ? Math.round(
                                    stats.studentStats.reduce((acc, s) => acc + s.percentage, 0) /
                                    stats.studentStats.length
                                )
                                : 0}
                            %
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Attendance Trends Chart */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold mb-6">Attendance Trends (Last 30 Days)</h3>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={trends}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={2} name="Attendance %" />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Flagged Students List */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-red-50">
                            <h3 className="text-lg font-semibold text-red-800">At-Risk Students (Below 75%)</h3>
                        </div>
                        <div className="overflow-y-auto max-h-80">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Student ID</th>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Attended</th>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Percentage</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {flagged.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                                                No students at risk! 🎉
                                            </td>
                                        </tr>
                                    ) : (
                                        flagged.map((student) => (
                                            <tr key={student.studentId} className="hover:bg-red-50">
                                                <td className="px-6 py-4 whitespace-nowrap font-medium">{student.studentId}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                                    {student.attended} / {student.totalClasses}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap font-bold text-red-600">
                                                    {student.percentage}%
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Detailed Student Stats */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800">All Student Statistics</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Student ID</th>
                                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Attendance Rate</th>
                                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Classes Attended</th>
                                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {stats?.studentStats.map((student) => (
                                    <tr key={student.studentId}>
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                                            {student.studentId}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="w-16 bg-gray-200 rounded-full h-2.5 mr-2">
                                                    <div
                                                        className={`h-2.5 rounded-full ${student.isBelowThreshold ? 'bg-red-600' : 'bg-green-600'
                                                            }`}
                                                        style={{ width: `${Math.min(100, student.percentage)}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-sm font-medium">{student.percentage}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                                            {student.attended} / {student.totalClasses}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {student.isBelowThreshold ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                    At Risk
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Good
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
