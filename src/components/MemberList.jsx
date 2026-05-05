export default function MemberList({
                                       members,
                                       onRemove,
                                       isAdmin,
                                       currentUserId,
                                       removeMessage,
                                   }) {
    return (
        <div className="space-y-3">

            {/* ✅ Show reassignment message after removal */}
            {removeMessage && (
                <div className="bg-amber-50 border border-amber-300 text-amber-800
                        p-4 rounded-xl text-sm font-medium flex items-start gap-2">
                    <span>📌</span>
                    <span>{removeMessage}</span>
                </div>
            )}

            {members.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                    No members found
                </div>
            ) : (
                members.map((m) => (
                    <div
                        key={m.userId}
                        className="flex justify-between items-center bg-white
                       px-4 py-3 rounded-xl shadow-sm border border-gray-100"
                    >
                        {/* Left — avatar + info */}
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-indigo-100 text-indigo-600
                              rounded-full flex items-center justify-center
                              font-bold text-sm">
                                {m.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-medium text-gray-800 text-sm">{m.name}</p>
                                <p className="text-gray-400 text-xs">{m.email}</p>
                            </div>
                        </div>

                        {/* Right — role + remove */}
                        <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium
                ${m.role === 'ADMIN'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600'}`}>
                {m.role}
              </span>

                            {isAdmin && m.userId !== currentUserId && (
                                <button
                                    onClick={() => onRemove(m.userId)}
                                    className="text-red-400 hover:text-red-600
                             text-xs font-medium transition ml-1
                             flex items-center gap-1"
                                    title="Remove member"
                                >
                                    ✕ Remove
                                </button>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}