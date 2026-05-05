import { useState } from 'react';

export default function TaskCard({ task, onUpdate, onDelete, onReassign, isAdmin, members = [] }) {

    const [showReassign, setShowReassign] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState('');

    // ✅ Overdue check — pure JS
    const isOverdue =
        task.dueDate &&
        task.status !== 'DONE' &&
        new Date(task.dueDate) < new Date(new Date().toDateString());

    const priorityColors = {
        HIGH:   'bg-red-100 text-red-700 border-red-200',
        MEDIUM: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        LOW:    'bg-green-100 text-green-700 border-green-200',
    };

    const statusColors = {
        TODO:        'bg-gray-100 text-gray-700',
        IN_PROGRESS: 'bg-blue-100 text-blue-700',
        DONE:        'bg-green-100 text-green-700',
    };

    const statusOptions = ['TODO', 'IN_PROGRESS', 'DONE'];

    const handleReassignSubmit = () => {
        if (!selectedUserId) return;
        onReassign(task.id, parseInt(selectedUserId));
        setShowReassign(false);
        setSelectedUserId('');
    };

    return (
        <div className={`
            rounded-xl shadow p-5 border transition
            ${isOverdue
            ? 'bg-red-50 border-red-400 border-2 shadow-red-100'
            : 'bg-white border-gray-100 hover:shadow-md'}
        `}>

            {/* ── Overdue Banner ── */}
            {isOverdue && (
                <div className="flex items-center gap-2 bg-red-500 text-white
                                text-xs font-bold px-3 py-1.5 rounded-lg mb-3">
                    <span className="animate-pulse">🔴</span>
                    OVERDUE — Due {task.dueDate}
                </div>
            )}

            {/* ── Header ── */}
            <div className="flex justify-between items-start mb-3">
                <h3 className={`font-semibold text-lg leading-tight
                    ${isOverdue ? 'text-red-800' : 'text-gray-800'}`}>
                    {task.title}
                </h3>
                <span className={`text-xs px-2 py-1 rounded-full border
                                  font-medium ml-2 shrink-0
                    ${priorityColors[task.priority]}`}>
                    {task.priority}
                </span>
            </div>

            {/* ── Description ── */}
            {task.description && (
                <p className={`text-sm mb-3
                    ${isOverdue ? 'text-red-700' : 'text-gray-500'}`}>
                    {task.description}
                </p>
            )}

            {/* ── Meta Info ── */}
            <div className="flex flex-wrap gap-2 mb-4 text-xs">
                {task.assigneeName && (
                    <span className={`px-2 py-1 rounded-full
                        ${isOverdue
                        ? 'bg-red-100 text-red-700'
                        : 'bg-indigo-50 text-indigo-600'}`}>
                        👤 {task.assigneeName}
                    </span>
                )}
                {task.dueDate && (
                    <span className={`px-2 py-1 rounded-full font-medium
                        ${isOverdue
                        ? 'bg-red-200 text-red-800 font-bold'
                        : 'bg-orange-50 text-orange-600'}`}>
                        📅 {task.dueDate}{isOverdue && ' ⚠️'}
                    </span>
                )}
                <span className={`px-2 py-1 rounded-full
                    ${isOverdue
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-50 text-gray-500'}`}>
                    ✍️ {task.createdByName}
                </span>
            </div>

            {/* ── Status + Actions Row ── */}
            <div className="flex justify-between items-center">
                <select
                    value={task.status}
                    onChange={(e) => onUpdate(task.id, { status: e.target.value })}
                    className={`text-xs px-3 py-1.5 rounded-lg font-medium
                                border cursor-pointer transition
                        ${isOverdue
                        ? 'border-red-300 bg-red-100 text-red-700'
                        : `border-0 ${statusColors[task.status]}`}`}
                >
                    {statusOptions.map((s) => (
                        <option key={s} value={s}>
                            {s.replace('_', ' ')}
                        </option>
                    ))}
                </select>

                {/* ── Admin Actions ── */}
                {isAdmin && (
                    <div className="flex items-center gap-2">
                        {/* ✅ Reassign Button */}
                        <button
                            onClick={() => {
                                setShowReassign(!showReassign);
                                setSelectedUserId('');
                            }}
                            className="text-indigo-400 hover:text-indigo-600
                                       text-xs font-medium transition
                                       flex items-center gap-1"
                            title="Reassign task"
                        >
                            🔄 Reassign
                        </button>

                        {/* Delete Button */}
                        <button
                            onClick={() => onDelete(task.id)}
                            className="text-red-400 hover:text-red-600
                                       text-xs transition flex items-center gap-1"
                            title="Delete task"
                        >
                            🗑 Delete
                        </button>
                    </div>
                )}
            </div>

            {/* ── Reassign Dropdown Panel ── */}
            {isAdmin && showReassign && (
                <div className={`mt-3 pt-3 border-t
                    ${isOverdue ? 'border-red-200' : 'border-gray-100'}`}>
                    <p className="text-xs font-semibold text-gray-600 mb-2">
                        🔄 Reassign to:
                    </p>
                    <div className="flex gap-2">
                        <select
                            className="flex-1 border border-gray-300 text-sm p-2
                                       rounded-lg focus:ring-2 focus:ring-indigo-400
                                       focus:outline-none"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                        >
                            <option value="">-- Select member --</option>
                            {members
                                .filter((m) => m.userId !== task.assigneeId)
                                .map((m) => (
                                    <option key={m.userId} value={m.userId}>
                                        {m.name} ({m.role})
                                    </option>
                                ))}
                        </select>
                        <button
                            onClick={handleReassignSubmit}
                            disabled={!selectedUserId}
                            className="bg-indigo-600 text-white px-3 py-2 rounded-lg
                                       text-xs font-semibold hover:bg-indigo-700
                                       disabled:opacity-40 transition"
                        >
                            ✅ Assign
                        </button>
                        <button
                            onClick={() => {
                                setShowReassign(false);
                                setSelectedUserId('');
                            }}
                            className="border border-gray-300 px-3 py-2 rounded-lg
                                       text-xs hover:bg-gray-50 transition"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}