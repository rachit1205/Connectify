function ChatHeader({ participant }) {
    if (!participant) return null;

    return (
        <header className="chat-header flex items-center gap-3 border-b border-gray-800 bg-[#111] p-4">

            <div className="chat-avatar flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-lg font-bold text-white">

                {participant.profilePicture?.url ? (
                    <img
                        src={participant.profilePicture.url}
                        alt={participant.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    participant.name?.charAt(0).toUpperCase()
                )}

            </div>

            <div>
                <h2 className="font-semibold text-white">
                    {participant.name}
                </h2>

                <p className="text-sm text-gray-400">
                    @{participant.username}
                </p>
            </div>

        </header>
    );
}

export default ChatHeader;