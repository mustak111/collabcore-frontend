import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function Dashboard() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get(`/projects/${projectId}/dashboard`)
            .then(({ data }) => setStats(data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [projectId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-400 text-lg">
                ⏳ Loading dashboard...
            </div>
        );
    }

    const statusColors = {
        TODO:        'bg-gray-100 text-gray-700 border-gray-200',
        IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-200',
        DONE:        'bg-green-100 text-green-700 border-green-200',
    };

    const statusIcons = {
        TODO:        '📋',
        IN_PROGRESS: '⚙️',
        DONE:        '✅',
    };

    const total = Number(stats.totalTasks) || 0;
    const done  = Number(stats.tasksByStatus?.DONE) || 0;

    // ✅ Find max tasks any single user has — for relative bar width
    const maxUserTasks = stats.tasksByUser?.length > 0
        ? Math.max(...stats.tasksByUser.map(u => Number(u.count)))
        : 1;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-5xl mx-auto">

                {/* ── Header ── */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => navigate(`/projects/${projectId}`)}
                        className="text-indigo-500 hover:underline text-sm"
                    >
                        ← Back to Project
                    </button>
                    <h1 className="text-3xl font-bold text-gray-800">
                        📊 Dashboard
                    </h1>
                </div>

                {/* ── Top Stat Cards ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <StatCard label="Total Tasks"  value={total}                                  color="indigo" icon="📌" />
                    <StatCard label="Overdue"       value={Number(stats.overdueTasks)}             color="red"   icon="⚠️" />
                    <StatCard label="Completed"     value={Number(stats.tasksByStatus?.DONE) || 0} color="green" icon="✅" />
                    <StatCard label="In Progress"   value={Number(stats.tasksByStatus?.IN_PROGRESS) || 0} color="blue" icon="⚙️" />
                </div>

                {/* ── Tasks by Status ── */}
                <div className="bg-white rounded-2xl shadow p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">
                        📊 Tasks by Status
                    </h2>
                    <div className="grid grid-cols-3 gap-4">
                        {stats.tasksByStatus &&
                            Object.entries(stats.tasksByStatus).map(([status, count]) => (
                                <div
                                    key={status}
                                    className={`p-4 rounded-xl border text-center ${statusColors[status] || 'bg-gray-50'}`}
                                >
                                    <div className="text-2xl mb-1">{statusIcons[status]}</div>
                                    <div className="text-3xl font-bold">{Number(count)}</div>
                                    <div className="text-sm font-medium mt-1">
                                        {status.replace('_', ' ')}
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>

                {/* ── Overall Progress Bar ── */}
                {total > 0 && (
                    <div className="bg-white rounded-2xl shadow p-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">
                            📈 Overall Progress
                        </h2>
                        <div className="flex items-center gap-4">
                            <div className="flex-1 bg-gray-200 rounded-full h-5 overflow-hidden">
                                <div
                                    className="bg-green-500 h-5 rounded-full transition-all duration-700"
                                    style={{ width: `${Math.round((done / total) * 100)}%` }}
                                />
                            </div>
                            <span className="text-sm font-bold text-gray-700 w-14 text-right">
                                {Math.round((done / total) * 100)}%
                            </span>
                        </div>
                        <p className="text-gray-400 text-xs mt-2">
                            {done} of {total} tasks completed
                        </p>
                    </div>
                )}

                {/* ── Tasks per User ── */}
                <div className="bg-white rounded-2xl shadow p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-5">
                        👥 Tasks per User
                    </h2>

                    {!stats.tasksByUser || stats.tasksByUser.length === 0 ? (
                        <p className="text-gray-400 text-center py-6">
                            No assigned tasks yet
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {stats.tasksByUser.map((u, i) => {
                                const userCount = Number(u.count);
                                // ✅ Percentage relative to user with MOST tasks = 100%
                                const barPercent = Math.round((userCount / maxUserTasks) * 100);
                                // ✅ Percentage of TOTAL tasks for label
                                const totalPercent = total > 0
                                    ? Math.round((userCount / total) * 100)
                                    : 0;

                                return (
                                    <div key={i} className="space-y-1">
                                        {/* User row */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                {/* Avatar */}
                                                <div className="w-9 h-9 bg-indigo-100 text-indigo-600
                                                                rounded-full flex items-center
                                                                justify-center font-bold text-sm shrink-0">
                                                    {u.userName?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-800 text-sm">
                                                        {u.userName}
                                                    </p>
                                                    <p className="text-gray-400 text-xs">
                                                        {totalPercent}% of total tasks
                                                    </p>
                                                </div>
                                            </div>
                                            {/* Task count badge */}
                                            <span className="text-indigo-600 font-bold text-sm bg-indigo-50
                                                             px-3 py-1 rounded-full shrink-0">
                                                {userCount} task{userCount !== 1 ? 's' : ''}
                                            </span>
                                        </div>

                                        {/* ✅ Full-width progress bar */}
                                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                                            <div
                                                className="h-3 rounded-full transition-all duration-700"
                                                style={{
                                                    width: `${barPercent}%`,
                                                    background: `linear-gradient(90deg, #6366f1, #8b5cf6)`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

// ── Stat Card Component ──────────────────────────────────────────
function StatCard({ label, value, color, icon }) {
    const colors = {
        indigo: 'bg-indigo-50 border-indigo-200 text-indigo-600',
        red:    'bg-red-50   border-red-200   text-red-600',
        green:  'bg-green-50 border-green-200 text-green-600',
        blue:   'bg-blue-50  border-blue-200  text-blue-600',
    };

    return (
        <div className={`rounded-2xl border p-5 text-center ${colors[color]}`}>
            <div className="text-3xl mb-1">{icon}</div>
            <div className="text-4xl font-bold">{value}</div>
            <div className="text-sm font-medium mt-1 opacity-80">{label}</div>
        </div>
    );
}