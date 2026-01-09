'use client';

import React, { useEffect, useState, use } from 'react';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import { api, AttendanceRecord, ClassData } from '@/lib/api';

export default function SessionPage({ params }: { params: Promise<{ classId: string }> }) {
    const { classId } = use(params);
    const [classData, setClassData] = useState<ClassData | null>(null);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [sessionActive, setSessionActive] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);

    // Fetch class details
    useEffect(() => {
        api.getClass(classId).then((res) => {
            if (res.success) setClassData(res.class);
            setLoading(false);
        });
    }, [classId]);

    // Poll for attendance updates
    useEffect(() => {
        if (!sessionActive) return;

        const fetchAttendance = () => {
            // Use today's date for current session
            const today = new Date().toISOString().split('T')[0];
            api.getClassAttendance(classId, today).then((res) => {
                if (res.success) setAttendance(res.records);
            });
        };

        fetchAttendance();
        const interval = setInterval(fetchAttendance, 5000);
        return () => clearInterval(interval);
    }, [classId, sessionActive]);

    const startSession = async () => {
        try {
            const res = await api.startSession(classId);
            if (res.success) {
                setSessionActive(true);
                setSessionId(res.session.sessionId);
            }
        } catch (err) {
            console.error('Failed to start session:', err);
            alert('Failed to start session');
        }
    };

    const stopSession = async () => {
        if (!sessionId) return;
        try {
            await api.stopSession(sessionId);
            setSessionActive(false);
            setSessionId(null);
        } catch (err) {
            console.error('Failed to stop session:', err);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!classData) return <div className="p-8 text-center text-red-500">Class not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{classData.name}</h1>
                        <p className="text-gray-500">Attendance Session</p>
                    </div>
                    <div className="space-x-4">
                        {!sessionActive ? (
                            <button
                                onClick={startSession}
                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                            >
                                Start Session
                            </button>
                        ) : (
                            <button
                                onClick={stopSession}
                                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
                            >
                                Stop Session
                            </button>
                        )}
                        <a href="/" className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                            Back to Dashboard
                        </a>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column: QR Code */}
                    <div className="md:col-span-1">
                        {sessionActive ? (
                            <QRCodeDisplay classId={classId} />
                        ) : (
                            <div className="bg-white p-8 rounded-lg shadow-lg text-center text-gray-500">
                                <p>Start a session to generate QR code</p>
                            </div>
                        )}

                        <div className="mt-8 bg-white p-6 rounded-lg shadow-lg">
                            <h3 className="text-lg font-semibold mb-4">Session Stats</h3>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Present:</span>
                                <span className="text-2xl font-bold text-green-600">{attendance.length}</span>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <span className="text-gray-600">Total Enrolled:</span>
                                <span className="text-xl font-semibold">{classData.students?.length || 0}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Live Attendance Feed */}
                    <div className="md:col-span-2">
                        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Live Attendance Feed</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Student</th>
                                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                                            <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {attendance.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                                                    No attendance marked yet
                                                </td>
                                            </tr>
                                        ) : (
                                            attendance.map((record) => (
                                                <tr key={record.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="font-medium text-gray-900">{record.studentName}</div>
                                                        <div className="text-sm text-gray-500">{record.studentId}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                                                        {new Date(record.timestamp).toLocaleTimeString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                            Verified
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
