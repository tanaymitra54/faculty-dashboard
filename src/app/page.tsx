'use client';

import React, { useEffect, useState } from 'react';
import { api, ClassData } from '@/lib/api';
import Link from 'next/link';

export default function DashboardHome() {
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{ totalStudents: number; todayAttendance: number } | null>(null);

  useEffect(() => {
    Promise.all([api.getClasses(), api.getDashboardStats()])
      .then(([classesRes, statsRes]) => {
        if (classesRes.success) setClasses(classesRes.classes);
        if (statsRes.success) setStats(statsRes.stats);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading Smart Attendance...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Smart Attendance <span className="text-blue-600">Hub</span>
          </h1>
          <p className="mt-2 text-lg text-gray-600">Faculty Dashboard & Classroom Management</p>
        </header>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Active Classes</h3>
            <p className="mt-2 text-4xl font-bold text-gray-900">{classes.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Students Enrolled</h3>
            <p className="mt-2 text-4xl font-bold text-gray-900">{stats?.totalStudents || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Attendance Today</h3>
            <p className="mt-2 text-4xl font-bold text-green-600">{stats?.todayAttendance || 0}</p>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Your Classes</h2>
          <div className="space-x-4">
            <Link
              href="/analytics"
              className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              View Analytics
            </Link>
            <button className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors">
              + Add New Class
            </button>
          </div>
        </div>

        {/* Class Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{cls.name}</h3>
                  <span className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full font-medium">
                    {cls.id.slice(0, 6)}...
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                    <span>{cls.students?.length || 0} Students</span>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                <Link
                  href={`/session/${cls.id}`}
                  className="flex-1 text-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Start Session
                </Link>
                <Link
                  href={`/analytics?classId=${cls.id}`}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 text-sm font-medium transition-colors"
                >
                  Stats
                </Link>
              </div>
            </div>
          ))}

          {/* New Class Placeholder Card (Visual only) */}
          <button className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-all min-h-[200px]">
            <svg
              className="w-12 h-12 mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="font-semibold">Create New Class</span>
          </button>
        </div>
      </div>
    </div >
  );
}
