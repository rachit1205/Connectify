
import { sendMediaMessage } from "../services/message.service";
import { Send, Paperclip } from "lucide-react";
import socket from "../services/socket.service";
import { useState, useRef ,useEffect} from "react";

function MessageInput({ conversationId }) {
    const [text, setText] = useState("");
   
    const [selectedFile, setSelectedFile] = useState(null);
    const [mediaLoading, setMediaLoading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState("");

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }

            clearTimeout(typingTimeoutRef.current);
        };
    }, [previewUrl]);

    const fileInputRef = useRef(null);

    const typingTimeoutRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const maxSize = 25 * 1024 * 1024;

        if (file.size > maxSize) {
            alert("File size cannot exceed 25 MB.");
            e.target.value = "";
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Only image and video files are allowed.");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
    };

    const handleMediaUpload = async () => {
        if (!selectedFile || mediaLoading) return;

        try {
            setMediaLoading(true);

            const formData = new FormData();

            formData.append("file", selectedFile);
            formData.append("conversationId", conversationId);
            
            if (text.trim()) {
                formData.append("text", text.trim());
            }

            await sendMediaMessage(formData);

            setSelectedFile(null);
            setPreviewUrl("");
            setText("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

        } catch (error) {
            console.log("Media upload error:", error);

            alert(
                error.response?.data?.message ||
                "Media upload failed"
            );
        } finally {
            setMediaLoading(false);
        }
    };

    const handleSend = (e) => {
        e.preventDefault();

        if (!text.trim()) return;

        if (!socket.connected) {
            alert("Socket connection nahi hai. Please wait.");
            return;
        }

    

        socket.emit("send_message", {
            conversationId,
            text: text.trim()
        });

        setText("");
        
    };

    const handleChange = (e) => {
        setText(e.target.value);

        if (!socket.connected) return;

        socket.emit("start_typing", {
            conversationId
        });

        clearTimeout(typingTimeoutRef.current);

        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("stop_typing", {
                conversationId
            });
        }, 1000);
    };

    return (
        <form
            onSubmit={handleSend}
            className="chat-composer relative flex items-center gap-3 border-t border-gray-800 bg-[#111] p-4"
        >

            {selectedFile && previewUrl && (
                <div className="chat-media-preview absolute bottom-20 left-4 rounded-xl border border-gray-700 bg-[#222] p-2">
                    {selectedFile.type.startsWith("image/") ? (
                        <img
                            src={previewUrl}
                            alt="Preview"
                            className="h-28 w-28 rounded-lg object-cover"
                        />
                    ) : (
                        <video
                            src={previewUrl}
                            controls
                            className="h-28 w-40 rounded-lg"
                        />
                    )}
                </div>
            )}

           <input
                type="file"
                accept="image/*,video/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />

            <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="chat-attach-button rounded-full bg-gray-700 p-3 text-white hover:bg-gray-600"
            >
                <Paperclip size={20} />
            </button>

            {selectedFile && (
                <div className="chat-file-actions flex items-center gap-2">
                    <span className="max-w-28 truncate text-xs text-gray-300">
                        {selectedFile.name}
                    </span>

                    <button
                        type="button"
                        onClick={handleMediaUpload}
                        disabled={mediaLoading}
                        className="rounded-full bg-green-600 px-3 py-2 text-xs text-white hover:bg-green-700 disabled:opacity-50"
                    >
                        {mediaLoading ? "Uploading..." : "Upload"}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSelectedFile(null);
                            setPreviewUrl("")
                            fileInputRef.current.value = "";
                        }}
                        className="text-xs text-red-400"
                    >
                        Cancel
                    </button>
                </div>
            )}

            <input
                type="text"
                value={text}
                onChange={handleChange}
                placeholder="Type a message..."
                className="chat-text-input flex-1 rounded-full border border-gray-700 bg-[#222] px-5 py-3 text-white outline-none focus:border-blue-500"
            />

            <button
                type="submit"
                disabled={!text.trim()}
                className="chat-send-button rounded-full bg-blue-600 p-3 text-white hover:bg-blue-700 disabled:opacity-50"
            >
                <Send size={20} />
            </button>
        </form>
    );
}

export default MessageInput;