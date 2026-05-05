import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function Projects() {
    const [projects, setProjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', description: '' });
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await API.get('/projects');
            setProjects(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            const { data } = await API.post('/projects', form);
            setProjects([...projects, data]);
            setShowModal(false);
            setForm({ name: '', description: '' });
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create project');
        } finally {
            setCreating(false);
        }
    };

    const roleColor = (role) =>
        role === 'ADMIN'
            ? 'bg-indigo-100 text-indigo-700'
            : 'bg-gray-100 text-gray-600';

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">My Projects</h1>
                        <p className="text-gray-500 mt-1">
                            {projects.length} project{projects.length !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 font-semibold transition flex items-center gap-2"
                    >
                        + New Project
                    </button>
                </div>

                {/* Projects Grid */}
                {loading ? (
                    <div className="text-center py-20 text-gray-400 text-lg">
                        ⏳ Loading projects...
                    </div>
                ) : projects.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">📂</div>
                        <p className="text-gray-500 text-lg">No projects yet.</p>
                        <p className="text-gray-400">Create your first project to get started!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {projects.map((p) => (
                            <div
                                key={p.id}
                                onClick={() => navigate(`/projects/${p.id}`)}
                                className="bg-white p-6 rounded-2xl shadow cursor-pointer hover:shadow-lg border-l-4 border-indigo-500 transition group"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition">
                                        {p.name}
                                    </h3>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColor(p.role)}`}>
                    {p.role}
                  </span>
                                </div>
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                                    {p.description || 'No description'}
                                </p>
                                <div className="flex justify-between items-center text-xs text-gray-400">
                                    <span>👑 {p.adminName}</span>
                                    <span>→ Open</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">
                            Create New Project
                        </h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Project Name
                                </label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    placeholder="e.g. Website Redesign"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                                    rows={3}
                                    placeholder="What is this project about?"
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({ ...form, description: e.target.value })
                                    }
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
                                >
                                    {creating ? '⏳ Creating...' : '✅ Create Project'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setForm({ name: '', description: '' });
                                    }}
                                    className="flex-1 border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}