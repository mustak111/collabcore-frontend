import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import MemberList from '../components/MemberList';

export default function ProjectDetail() {
    const { projectId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [project, setProject]               = useState(null);
    const [tasks, setTasks]                   = useState([]);
    const [members, setMembers]               = useState([]);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [isAdmin, setIsAdmin]               = useState(false);
    const [activeTab, setActiveTab]           = useState('tasks');
    const [error, setError]                   = useState('');

    // ✅ NEW — reassignment message after member removal
    const [removeMessage, setRemoveMessage]   = useState('');

    // Task modal
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [taskForm, setTaskForm] = useState({
        title:       '',
        description: '',
        dueDate:     '',
        priority:    'MEDIUM',
        assignedTo:  '',
    });
    const [creatingTask, setCreatingTask] = useState(false);

    // Member modal
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [selectedEmail, setSelectedEmail]     = useState('');
    const [addingMember, setAddingMember]       = useState(false);

    useEffect(() => {
        fetchAll();
    }, [projectId]);

    // ─── Fetch All Data ───────────────────────────────────────────
    const fetchAll = async () => {
        try {
            setError('');
            const [projectsRes, tasksRes, membersRes] = await Promise.all([
                API.get('/projects'),
                API.get(`/projects/${projectId}/tasks`),
                API.get(`/projects/${projectId}/members`),
            ]);

            const currentProject = projectsRes.data.find(
                (p) => p.id === parseInt(projectId)
            );

            if (!currentProject) {
                setError('Project not found or you are not a member.');
                return;
            }

            const adminStatus = currentProject?.role === 'ADMIN';
            setProject(currentProject);
            setIsAdmin(adminStatus);
            setTasks(tasksRes.data);
            setMembers(membersRes.data);

            // Fetch available users only if admin
            if (adminStatus) {
                const availRes = await API.get(
                    `/projects/${projectId}/available-users`
                );
                setAvailableUsers(availRes.data);
            }
        } catch (err) {
            console.error(err);
            setError('Failed to load project. Please try again.');
        }
    };

    // ─── Task Handlers ────────────────────────────────────────────
    const handleCreateTask = async (e) => {
        e.preventDefault();
        setCreatingTask(true);
        try {
            const payload = {
                title:       taskForm.title,
                description: taskForm.description,
                dueDate:     taskForm.dueDate || null,
                priority:    taskForm.priority,
                assignedTo:  taskForm.assignedTo
                    ? parseInt(taskForm.assignedTo)
                    : null,
            };
            const { data } = await API.post(
                `/projects/${projectId}/tasks`, payload
            );
            setTasks((prev) => [...prev, data]);
            setShowTaskModal(false);
            setTaskForm({
                title: '', description: '',
                dueDate: '', priority: 'MEDIUM', assignedTo: '',
            });
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create task');
        } finally {
            setCreatingTask(false);
        }
    };

    const handleUpdateTask = async (taskId, updates) => {
        try {
            const { data } = await API.put(
                `/projects/${projectId}/tasks/${taskId}`, updates
            );
            setTasks((prev) =>
                prev.map((t) => (t.id === taskId ? data : t))
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update task');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await API.delete(`/projects/${projectId}/tasks/${taskId}`);
            setTasks((prev) => prev.filter((t) => t.id !== taskId));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete task');
        }
    };
    // ── 1. ADD this handler after handleDeleteTask ─────────────────
    const handleReassignTask = async (taskId, newUserId) => {
        try {
            const { data } = await API.put(
                `/projects/${projectId}/tasks/${taskId}`,
                { assignedTo: newUserId }
            );
            setTasks((prev) =>
                prev.map((t) => (t.id === taskId ? data : t))
            );
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to reassign task');
        }
    };

    // ─── Member Handlers ──────────────────────────────────────────
    const handleAddMember = async (e) => {
        e.preventDefault();
        if (!selectedEmail) return;
        setAddingMember(true);
        try {
            await API.post(`/projects/${projectId}/members`, {
                email: selectedEmail,
            });
            setSelectedEmail('');
            setShowMemberModal(false);
            await fetchAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add member');
        } finally {
            setAddingMember(false);
        }
    };

    // ✅ UPDATED — shows auto-reassignment message from backend
    const handleRemoveMember = async (memberId) => {
        if (!confirm(
            'Remove this member?\n\n' +
            '⚠️ Their incomplete/overdue tasks will be automatically reassigned to the Admin.'
        )) return;

        try {
            // ✅ Backend returns descriptive message about reassignment
            const { data } = await API.delete(
                `/projects/${projectId}/members/${memberId}`
            );

            // ✅ Show the reassignment message in Members tab
            setRemoveMessage(data);
            await fetchAll();

            // ✅ Auto-clear message after 6 seconds
            setTimeout(() => setRemoveMessage(''), 6000);

        } catch (err) {
            alert(err.response?.data?.message || 'Failed to remove member');
        }
    };

    // ─── Kanban Groups ────────────────────────────────────────────
    const statusGroups = {
        TODO:        tasks.filter((t) => t.status === 'TODO'),
        IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
        DONE:        tasks.filter((t) => t.status === 'DONE'),
    };

    const statusLabels = {
        TODO:        '📋 To Do',
        IN_PROGRESS: '⚙️ In Progress',
        DONE:        '✅ Done',
    };

    // ─── Overdue Count for badge ──────────────────────────────────
    const overdueCount = tasks.filter(
        (t) =>
            t.dueDate &&
            t.status !== 'DONE' &&
            new Date(t.dueDate) < new Date(new Date().toDateString())
    ).length;

    // ─── Error State ──────────────────────────────────────────────
    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p className="text-red-500 text-lg font-medium">{error}</p>
                <button
                    onClick={() => navigate('/projects')}
                    className="bg-indigo-600 text-white px-5 py-2 rounded-xl hover:bg-indigo-700 transition"
                >
                    ← Back to Projects
                </button>
            </div>
        );
    }

    // ─── Loading State ────────────────────────────────────────────
    if (!project) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-400 text-lg">
                ⏳ Loading project...
            </div>
        );
    }

    // ─── Main Render ──────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-gray-50">

            {/* ════════════════════════════════════════
                Project Header
            ════════════════════════════════════════ */}
            <div className="bg-white shadow-sm px-6 py-5 border-b">
                <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-3">
                    <div>
                        <button
                            onClick={() => navigate('/projects')}
                            className="text-indigo-500 text-sm hover:underline mb-1 flex items-center gap-1"
                        >
                            ← Back to Projects
                        </button>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {project.name}
                        </h1>
                        <p className="text-gray-500 text-sm">
                            {project.description}
                        </p>
                    </div>

                    <div className="flex gap-3 flex-wrap">
                        <button
                            onClick={() =>
                                navigate(`/projects/${projectId}/dashboard`)
                            }
                            className="bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 font-medium transition"
                        >
                            📊 Dashboard
                        </button>

                        {isAdmin && (
                            <>
                                <button
                                    onClick={() => setShowTaskModal(true)}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 font-medium transition"
                                >
                                    + Add Task
                                </button>
                                <button
                                    onClick={() => setShowMemberModal(true)}
                                    className="bg-white border border-indigo-600 text-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-50 font-medium transition"
                                >
                                    + Add Member
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ════════════════════════════════════════
                Overdue Global Alert Banner
            ════════════════════════════════════════ */}
            {overdueCount > 0 && (
                <div className="max-w-7xl mx-auto px-6 pt-4">
                    <div className="bg-red-50 border-l-4 border-red-500 text-red-700
                                    px-5 py-3 rounded-xl flex items-center gap-3 shadow-sm">
                        <span className="text-xl animate-pulse">🔴</span>
                        <p className="font-semibold text-sm">
                            {overdueCount} overdue task{overdueCount > 1 ? 's' : ''} need
                            {overdueCount === 1 ? 's' : ''} immediate attention!
                        </p>
                    </div>
                </div>
            )}

            {/* ════════════════════════════════════════
                Tabs
            ════════════════════════════════════════ */}
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex gap-4 border-b mb-6">
                    {['tasks', 'members'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-3 px-1 font-semibold capitalize transition border-b-2 flex items-center gap-2 ${
                                activeTab === tab
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {tab === 'tasks' ? (
                                <>
                                    📋 Tasks ({tasks.length})
                                    {/* ✅ Overdue badge on tab */}
                                    {overdueCount > 0 && (
                                        <span className="bg-red-500 text-white text-xs
                                                         px-1.5 py-0.5 rounded-full font-bold
                                                         animate-pulse">
                                            {overdueCount}
                                        </span>
                                    )}
                                </>
                            ) : (
                                `👥 Members (${members.length})`
                            )}
                        </button>
                    ))}
                </div>

                {/* ════════════════════════════════════════
                    Tasks — Kanban Board
                ════════════════════════════════════════ */}
                {activeTab === 'tasks' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {Object.entries(statusGroups).map(
                            ([status, statusTasks]) => {

                                // Count overdue in this column
                                const colOverdue = statusTasks.filter(
                                    (t) =>
                                        t.dueDate &&
                                        t.status !== 'DONE' &&
                                        new Date(t.dueDate) <
                                        new Date(new Date().toDateString())
                                ).length;

                                return (
                                    <div key={status}>
                                        {/* Column Header */}
                                        <div className="flex items-center gap-2 mb-4">
                                            <h2 className="font-bold text-gray-700">
                                                {statusLabels[status]}
                                            </h2>
                                            <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                                            {statusTasks.length}
                                        </span>
                                            {/* ✅ Overdue badge per column */}
                                            {colOverdue > 0 && (
                                                <span className="bg-red-500 text-white text-xs
                                                             px-2 py-0.5 rounded-full font-bold
                                                             flex items-center gap-1">
                                                🔴 {colOverdue} overdue
                                            </span>
                                            )}
                                        </div>

                                        {/* Task Cards */}
                                        <div className="space-y-3">
                                            {statusTasks.length === 0 ? (
                                                <div className="text-center py-10 text-gray-300 bg-white rounded-xl border-2 border-dashed text-sm">
                                                    No tasks here
                                                </div>
                                            ) : (
                                                statusTasks.map((task) => (
                                                    <TaskCard
                                                        key={task.id}
                                                        task={task}
                                                        onUpdate={handleUpdateTask}
                                                        onDelete={handleDeleteTask}
                                                        onReassign={handleReassignTask}   // ✅ NEW
                                                        isAdmin={isAdmin}
                                                        members={members}                  // ✅ NEW — for reassign dropdown
                                                    />
                                                ))
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                )}

                {/* ════════════════════════════════════════
                    Members Tab
                ════════════════════════════════════════ */}
                {activeTab === 'members' && (
                    <div className="max-w-2xl">
                        {/* ✅ Pass removeMessage to MemberList */}
                        <MemberList
                            members={members}
                            onRemove={handleRemoveMember}
                            isAdmin={isAdmin}
                            currentUserId={user?.id}
                            removeMessage={removeMessage}
                        />
                    </div>
                )}
            </div>

            {/* ════════════════════════════════════════
                Create Task Modal
            ════════════════════════════════════════ */}
            {showTaskModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-lg shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">
                            Create New Task
                        </h2>
                        <form onSubmit={handleCreateTask} className="space-y-4">

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                    placeholder="Task title"
                                    value={taskForm.title}
                                    onChange={(e) =>
                                        setTaskForm({ ...taskForm, title: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none resize-none"
                                    rows={2}
                                    placeholder="Task description"
                                    value={taskForm.description}
                                    onChange={(e) =>
                                        setTaskForm({ ...taskForm, description: e.target.value })
                                    }
                                />
                            </div>

                            {/* Due Date + Priority */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Due Date
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                        value={taskForm.dueDate}
                                        onChange={(e) =>
                                            setTaskForm({ ...taskForm, dueDate: e.target.value })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Priority
                                    </label>
                                    <select
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                        value={taskForm.priority}
                                        onChange={(e) =>
                                            setTaskForm({ ...taskForm, priority: e.target.value })
                                        }
                                    >
                                        <option value="LOW">🟢 Low</option>
                                        <option value="MEDIUM">🟡 Medium</option>
                                        <option value="HIGH">🔴 High</option>
                                    </select>
                                </div>
                            </div>

                            {/* Assign To */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Assign To
                                </label>
                                <select
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                    value={taskForm.assignedTo}
                                    onChange={(e) =>
                                        setTaskForm({ ...taskForm, assignedTo: e.target.value })
                                    }
                                >
                                    <option value="">-- Unassigned --</option>
                                    {members.map((m) => (
                                        <option key={m.userId} value={m.userId}>
                                            {m.name} ({m.role})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={creatingTask}
                                    className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
                                >
                                    {creatingTask ? '⏳ Creating...' : '✅ Create Task'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(false)}
                                    className="flex-1 border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ════════════════════════════════════════
                Add Member Modal
            ════════════════════════════════════════ */}
            {showMemberModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-2 text-gray-800">
                            Add Member
                        </h2>
                        <p className="text-gray-500 text-sm mb-6">
                            Select a registered user to add to this project.
                        </p>

                        {availableUsers.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-4xl mb-3">🎉</p>
                                <p className="text-gray-500 font-medium">
                                    All registered users are already members!
                                </p>
                                <button
                                    onClick={() => setShowMemberModal(false)}
                                    className="mt-4 border border-gray-300 px-5 py-2 rounded-xl text-sm hover:bg-gray-50 transition"
                                >
                                    Close
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleAddMember} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Select User
                                    </label>
                                    <select
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                        value={selectedEmail}
                                        onChange={(e) => setSelectedEmail(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Choose a user --</option>
                                        {availableUsers.map((u) => (
                                            <option key={u.id} value={u.email}>
                                                {u.name} ({u.email})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={addingMember || !selectedEmail}
                                        className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
                                    >
                                        {addingMember ? '⏳ Adding...' : '✅ Add Member'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowMemberModal(false);
                                            setSelectedEmail('');
                                        }}
                                        className="flex-1 border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}