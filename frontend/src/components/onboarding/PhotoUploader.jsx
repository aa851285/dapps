
import { useRef, useState } from "react";

import {
  FaCamera,
  FaCloudUploadAlt,
  FaCrown,
  FaTrash,
  FaCheckCircle,
  FaImage,
  FaSpinner,
  FaPlus,
} from "react-icons/fa";

import api from "../../api/axios";

const MAX_PHOTOS = 6;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function PhotoUploader({
  photos = [],
  onPhotosChange,
}) {
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const remaining = MAX_PHOTOS - photos.length;
  const busy = uploading || Boolean(processingId);

  const updatePhotos = (data) => {
    onPhotosChange(
      data.photos || [],
      data.completionPercentage
    );
  };

  const validateFile = (file) => {
    if (!file) {
      return "Please select an image.";
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Only JPG, PNG and WebP images are allowed.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "Each photo must be 5 MB or smaller.";
    }

    return null;
  };

  const uploadFiles = async (selectedFiles) => {
    const files = Array.from(selectedFiles || []);

    if (!files.length || busy) return;

    setError("");
    setSuccess("");

    if (files.length > remaining) {
      setError(
        `You can add only ${remaining} more photo${remaining === 1 ? "" : "s"
        }.`
      );
      return;
    }

    for (const file of files) {
      const validationError = validateFile(file);

      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setUploading(true);

    let uploadedCount = 0;

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("photo", file);

        // Use fetch with FormData so the browser sets
        // the multipart boundary automatically.
        const { data: result } = await api.post(
          "/photos/upload",
          formData
        );

        if (!result.success) {
          throw new Error(
            result.message || "Photo upload failed."
          );
        }

        updatePhotos(result);
        uploadedCount += 1;
      }

      setSuccess(
        `${uploadedCount} photo${uploadedCount === 1 ? "" : "s"
        } uploaded successfully.`
      );
    } catch (err) {
      setError(
        uploadedCount > 0
          ? `${uploadedCount} photo(s) uploaded. ${err.message
          }`
          : err.message
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event) => {
    uploadFiles(event.target.files);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    if (!busy) {
      uploadFiles(event.dataTransfer.files);
    }
  };

  const setPrimary = async (photoId) => {
    if (busy) return;

    setError("");
    setSuccess("");
    setProcessingId(photoId);

    try {
      const { data } = await api.patch(
        `/photos/${photoId}/primary`
      );

      updatePhotos(data);
      setSuccess("Main profile photo updated.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to set the main photo."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const deletePhoto = async (photoId) => {
    if (busy) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this photo?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setProcessingId(photoId);

    try {
      const { data } = await api.delete(
        `/photos/${photoId}`
      );

      updatePhotos(data);
      setSuccess("Photo removed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete the photo."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFileChange}
        aria-label="Select profile photos"
      />

      {/* UPLOAD AREA */}
      <div
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition sm:p-10 ${dragging
            ? "border-brand bg-brand/10"
            : "border-brand/30 bg-brand/[0.035]"
          }`}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/15 text-brand">
          {uploading ? (
            <FaSpinner className="animate-spin text-2xl" />
          ) : (
            <FaCloudUploadAlt className="text-3xl" />
          )}
        </div>

        <h3 className="font-heading text-xl font-bold">
          {uploading
            ? "Uploading your photos..."
            : "Upload your best photos"}
        </h3>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-gray-400">
          Drag and drop photos here, or browse your
          computer to select images.
        </p>

        <button
          type="button"
          disabled={busy || remaining === 0}
          onClick={() => fileInputRef.current?.click()}
          className="mt-6 inline-flex items-center justify-center gap-3 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <FaSpinner className="animate-spin" />
          ) : (
            <FaPlus />
          )}

          {uploading
            ? "Uploading..."
            : "Choose Photos"}
        </button>

        <p className="mt-5 text-xs text-gray-500">
          JPG, PNG or WebP · Maximum 5 MB each ·
          Up to 6 photos
        </p>
      </div>

      {/* MESSAGES */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          <FaCheckCircle />
          {success}
        </div>
      )}

      {/* PHOTO GRID */}
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold">
              Your Photos
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Choose which photo appears as your main picture.
            </p>
          </div>

          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-gray-300">
            {photos.length} / {MAX_PHOTOS} Photos
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {photos.map((photo) => (
            <div
              key={photo._id}
              className={`group relative aspect-[4/5] overflow-hidden rounded-2xl border ${photo.isPrimary
                  ? "border-brand"
                  : "border-white/10"
                } bg-white/5`}
            >
              <img
                src={photo.url}
                alt={
                  photo.isPrimary
                    ? "Main profile photo"
                    : "Profile photo"
                }
                className="h-full w-full object-cover"
                loading="lazy"
              />

              {photo.isPrimary && (
                <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[10px] font-bold text-white">
                  <FaCrown />
                  MAIN PHOTO
                </span>
              )}

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-12">
                {!photo.isPrimary ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setPrimary(photo._id)}
                    className="rounded-lg bg-white/15 px-2.5 py-2 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-brand disabled:opacity-50"
                  >
                    {processingId === photo._id ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      "Set Main"
                    )}
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-white/90">
                    Primary
                  </span>
                )}

                <button
                  type="button"
                  aria-label="Delete photo"
                  disabled={busy}
                  onClick={() => deletePhoto(photo._id)}
                  className="rounded-lg bg-red-500/80 p-2.5 text-white hover:bg-red-500 disabled:opacity-50"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
          ))}

          {Array.from({
            length: Math.max(0, MAX_PHOTOS - photos.length),
          }).map((_, index) => (
            <button
              key={`empty-${index}`}
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.025] text-gray-500 transition hover:border-brand/40 hover:text-brand-light disabled:opacity-50"
            >
              <FaImage className="text-2xl" />
              <span className="text-xs font-medium">
                Add Photo
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
        <FaCamera className="mt-1 shrink-0 text-brand-light" />

        <p className="text-xs leading-6 text-gray-400">
          Choose clear, recent photographs of yourself.
          Images may require review before appearing
          in member discovery. Avoid uploading private
          documents or other people's photos without permission.
        </p>
      </div>
    </div>
  );
}
