import { useState } from "react";
import { createPost } from "../services/post.service";

function CreatePost({ onPostCreated }) {
    const [caption, setCaption] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle image selection
   const handleImageChange = (e) => {
        const selectedImage = e.target.files[0];

        if (!selectedImage) return;

        // Check image type
        if (!selectedImage.type.startsWith("image/")) {
            setError("Please select a valid image");
            e.target.value = "";
            return;
        }

        // Check image size (5 MB)
        if (selectedImage.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB");
            e.target.value = "";
            return;
        }

        setError("");
        setImage(selectedImage);
        setPreview(URL.createObjectURL(selectedImage));
    };
    const handleRemoveImage = () => {
        setImage(null);
        setPreview("");
    };

    // Create post
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            const formData = new FormData();

            formData.append("caption", caption);
            
            if (image) {
                formData.append("image", image);
            }

            const response = await createPost(formData);

            // Notify parent component
            onPostCreated(response.post);

            // Reset form
            setCaption("");
            setImage(null);
            setPreview("");

            e.target.reset();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create post"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-post mb-8 rounded-xl border border-gray-800 bg-[#111] p-5">

            <h2 className="mb-4 text-xl font-bold text-white">
                Create Post
            </h2>

            <form onSubmit={handleSubmit}>

                {/* Caption */}
                <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="What's on your mind?"
                    rows="3"
                    className="mb-4 w-full resize-none rounded-lg border border-gray-700 bg-[#1a1a1a] p-3 text-white outline-none focus:border-blue-500"
                />

                {/* Image Preview */}
                {preview && (
                    <div className="mb-4">
                        <img
                            src={preview}
                            alt="Preview"
                            className="max-h-80 w-full rounded-lg object-contain"
                        />

                        <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        >
                            Remove Image
                        </button>
                    </div>
                )}

                {/* Image Upload */}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="mb-4 block w-full text-sm text-gray-400"
                />

                {/* Error */}
                {error && (
                    <p className="mb-3 text-sm text-red-500">
                        {error}
                    </p>
                )}

                {/* Publish Button */}
                <button
                    type="submit"
                    disabled={loading || (!caption.trim() && !image)}
                    className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Publishing..." : "Share Post"}
                </button>

            </form>

        </div>
    );
}

export default CreatePost;