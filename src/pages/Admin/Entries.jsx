import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { entriesApi, categoriesApi } from "../../api/client";
import { uploadImage } from "../../utils/imageUpload";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const AdminEntries = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [imageUrls, setImageUrls] = useState([""]);
  const [uploadingImages, setUploadingImages] = useState({});
  const [selectedCategories, setSelectedCategories] = useState([]);
  const fileInputRefs = useRef({});
  const { register, handleSubmit, reset, setValue, watch } = useForm();

  useEffect(() => {
    let mounted = true;

    const loadEntries = async () => {
      setLoading(true);
      setError(null);
      try {
        const [entriesRes, categoriesRes] = await Promise.all([
          entriesApi.list(),
          categoriesApi.list(),
        ]);
        if (mounted) {
          setItems(entriesRes?.data?.data || entriesRes?.data || []);
          setCategories(categoriesRes?.data?.data || categoriesRes?.data || []);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load entries");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadEntries();

    return () => {
      mounted = false;
    };
  }, []);

  const loadEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const [entriesRes, categoriesRes] = await Promise.all([
        entriesApi.list(),
        categoriesApi.list(),
      ]);
      setItems(entriesRes?.data?.data || entriesRes?.data || []);
      setCategories(categoriesRes?.data?.data || categoriesRes?.data || []);
    } catch (e) {
      setError(e?.message || "Failed to load entries");
    } finally {
      setLoading(false);
    }
  };

  const addImageUrl = () => {
    setImageUrls([...imageUrls, ""]);
  };

  const removeImageUrl = (index) => {
    if (imageUrls.length > 1) {
      setImageUrls(imageUrls.filter((_, i) => i !== index));
    }
  };

  const handleImageUpload = async (file, index) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Set uploading state for this specific image
    setUploadingImages((prev) => ({ ...prev, [index]: true }));

    try {
      const url = await uploadImage(file);
      const newUrls = [...imageUrls];
      newUrls[index] = url;
      setImageUrls(newUrls);
      toast.success("Image uploaded successfully");

      // Clear file input (check both create and edit refs)
      const createRef = fileInputRefs.current[`create-${index}`];
      const editRef = fileInputRefs.current[`edit-${index}`];
      if (createRef) createRef.value = "";
      if (editRef) editRef.value = "";
    } catch (error) {
      toast.error(error.message || "Failed to upload image");
    } finally {
      setUploadingImages((prev) => {
        const newState = { ...prev };
        delete newState[index];
        return newState;
      });
    }
  };

  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const startEdit = (entry) => {
    setEditingId(entry._id || entry.id);
    setValue("title", entry.title);
    setValue("description", entry.description || "");

    // Set image URLs
    if (entry.images && entry.images.length > 0) {
      setImageUrls([...entry.images]);
    } else {
      setImageUrls([""]);
    }

    // Set selected categories
    if (entry.categories && entry.categories.length > 0) {
      setSelectedCategories(entry.categories);
    } else {
      setSelectedCategories([]);
    }

    if (entry.location) {
      setValue("lat", entry.location.lat);
      setValue("lng", entry.location.lng);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setImageUrls([""]);
    setSelectedCategories([]);
    setUploadingImages({});
    reset();
  };

  const onCreate = async (values) => {
    try {
      const payload = {
        title: values.title,
        description: values.description,
        images: imageUrls.filter((url) => url.trim()),
        categories: selectedCategories,
      };
      if (values.lat && values.lng) {
        payload.location = {
          lat: parseFloat(values.lat),
          lng: parseFloat(values.lng),
        };
      }
      await entriesApi.create(payload);
      toast.success("Entry created");
      reset();
      setImageUrls([""]);
      setSelectedCategories([]);
      setUploadingImages({});
      await loadEntries();
    } catch (e) {
      toast.error(e?.message || "Create failed");
    }
  };

  const onUpdate = async (values, entryId) => {
    try {
      const payload = {
        title: values.title,
        description: values.description,
        images: imageUrls.filter((url) => url.trim()),
        categories: selectedCategories,
      };
      if (values.lat && values.lng) {
        payload.location = {
          lat: parseFloat(values.lat),
          lng: parseFloat(values.lng),
        };
      }
      await entriesApi.update(entryId, payload);
      toast.success("Entry updated");
      setEditingId(null);
      reset();
      setImageUrls([""]);
      setSelectedCategories([]);
      setUploadingImages({});
      await loadEntries();
    } catch (e) {
      toast.error(e?.message || "Update failed");
    }
  };

  const onDelete = async (entryId) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await entriesApi.remove(entryId);
      toast.success("Entry deleted");
      await loadEntries();
    } catch (e) {
      toast.error(e?.message || "Delete failed");
    }
  };

  if (loading) return <Loader />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setLoading(true);
          Promise.all([entriesApi.list(), categoriesApi.list()])
            .then(([entriesRes, categoriesRes]) => {
              setItems(entriesRes?.data?.data || entriesRes?.data || []);
              setCategories(
                categoriesRes?.data?.data || categoriesRes?.data || []
              );
            })
            .catch((e) => setError(e?.message || "Failed to load entries"))
            .finally(() => setLoading(false));
        }}
      />
    );

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        Entries Management
      </h1>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            All Entries
          </h2>
          <div className="space-y-3 sm:space-y-4 max-h-[600px] overflow-y-auto">
            {items.map((e) => {
              const entryId = e._id || e.id;
              const isEditing = editingId === entryId;

              return (
                <div
                  key={entryId}
                  className="p-4 sm:p-6 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700"
                >
                  {isEditing ? (
                    <form
                      onSubmit={handleSubmit((values) =>
                        onUpdate(values, entryId)
                      )}
                      className="space-y-3 sm:space-y-4"
                    >
                      <input
                        className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                        placeholder="Title"
                        {...register("title", { required: true })}
                      />
                      <textarea
                        className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base resize-y"
                        placeholder="Description"
                        rows={3}
                        {...register("description")}
                      />

                      {/* Image Uploads */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Images
                        </label>
                        <div className="space-y-2">
                          {imageUrls.map((url, index) => (
                            <div key={index} className="space-y-2">
                              <div className="flex gap-2">
                                <input
                                  ref={(el) =>
                                    (fileInputRefs.current[`edit-${index}`] =
                                      el)
                                  }
                                  type="file"
                                  accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleImageUpload(file, index);
                                    }
                                  }}
                                  className="hidden"
                                  id={`edit-image-${index}`}
                                  disabled={uploadingImages[index]}
                                />
                                <label
                                  htmlFor={`edit-image-${index}`}
                                  className={`flex-1 cursor-pointer rounded-lg border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-sm sm:text-base text-center transition-colors ${
                                    uploadingImages[index]
                                      ? "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                                      : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                                  }`}
                                >
                                  {uploadingImages[index] ? (
                                    <span className="flex items-center justify-center gap-2">
                                      <svg
                                        className="animate-spin h-4 w-4"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <circle
                                          className="opacity-25"
                                          cx="12"
                                          cy="12"
                                          r="10"
                                          stroke="currentColor"
                                          strokeWidth="4"
                                        ></circle>
                                        <path
                                          className="opacity-75"
                                          fill="currentColor"
                                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                      </svg>
                                      Uploading...
                                    </span>
                                  ) : (
                                    "Choose Image File"
                                  )}
                                </label>
                                {imageUrls.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeImageUrl(index)}
                                    className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
                                    aria-label="Remove image"
                                    disabled={uploadingImages[index]}
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                              {url && (
                                <div className="relative">
                                  <img
                                    src={url}
                                    alt={`Preview ${index + 1}`}
                                    className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-zinc-700"
                                    onError={(e) => {
                                      e.target.src =
                                        "https://via.placeholder.com/400x300?text=Image+Not+Found";
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={addImageUrl}
                            className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-600 text-gray-700 dark:text-gray-300 text-sm font-medium transition-colors border border-gray-300 dark:border-zinc-600"
                          >
                            + Add Another Image
                          </button>
                        </div>
                      </div>

                      {/* Categories Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Categories
                        </label>
                        <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 dark:border-zinc-700 rounded-lg p-3 bg-gray-50 dark:bg-zinc-900">
                          {categories.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              No categories available
                            </p>
                          ) : (
                            categories.map((cat) => {
                              const categoryId = cat._id || cat.id;
                              const isSelected =
                                selectedCategories.includes(categoryId);
                              return (
                                <label
                                  key={categoryId}
                                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleCategory(categoryId)}
                                    className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 dark:bg-zinc-700 dark:border-zinc-600"
                                  />
                                  <span className="text-sm text-gray-900 dark:text-white">
                                    {cat.name}
                                  </span>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className="rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                          placeholder="Latitude"
                          type="number"
                          step="any"
                          {...register("lat")}
                        />
                        <input
                          className="rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                          placeholder="Longitude"
                          type="number"
                          step="any"
                          {...register("lng")}
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button
                          type="submit"
                          className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors text-sm sm:text-base"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-gray-600 dark:bg-zinc-700 hover:bg-gray-500 dark:hover:bg-zinc-600 text-white font-medium transition-colors text-sm sm:text-base"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {e.title}
                        </h3>
                        {e.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                            {e.description}
                          </p>
                        )}
                        {e.categories && e.categories.length > 0 && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Categories: {e.categories.length}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(e)}
                          className="px-3 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onDelete(entryId)}
                          className="px-3 sm:px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {items.length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8 sm:py-12">
              No entries found
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Create Entry
          </h2>
          <form
            onSubmit={handleSubmit(onCreate)}
            className="bg-white dark:bg-zinc-800 p-4 sm:p-6 rounded-lg space-y-3 sm:space-y-4 border border-gray-200 dark:border-zinc-700"
          >
            <input
              className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
              placeholder="Title"
              {...register("title", { required: true })}
            />
            <textarea
              className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base resize-y"
              placeholder="Description"
              rows={4}
              {...register("description")}
            />

            {/* Image Uploads */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Images
              </label>
              <div className="space-y-2">
                {imageUrls.map((url, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        ref={(el) =>
                          (fileInputRefs.current[`create-${index}`] = el)
                        }
                        type="file"
                        accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(file, index);
                          }
                        }}
                        className="hidden"
                        id={`create-image-${index}`}
                        disabled={uploadingImages[index]}
                      />
                      <label
                        htmlFor={`create-image-${index}`}
                        className={`flex-1 cursor-pointer rounded-lg border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-sm sm:text-base text-center transition-colors ${
                          uploadingImages[index]
                            ? "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                            : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {uploadingImages[index] ? (
                          <span className="flex items-center justify-center gap-2">
                            <svg
                              className="animate-spin h-4 w-4"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Uploading...
                          </span>
                        ) : (
                          "Choose Image File"
                        )}
                      </label>
                      {imageUrls.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImageUrl(index)}
                          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
                          aria-label="Remove image"
                          disabled={uploadingImages[index]}
                        >
                          ×
                        </button>
                      )}
                    </div>
                    {url && (
                      <div className="relative">
                        <img
                          src={url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-zinc-700"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/400x300?text=Image+Not+Found";
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-600 text-gray-700 dark:text-gray-300 text-sm font-medium transition-colors border border-gray-300 dark:border-zinc-600"
                >
                  + Add Another Image
                </button>
              </div>
            </div>

            {/* Categories Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Categories
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 dark:border-zinc-700 rounded-lg p-3 bg-gray-50 dark:bg-zinc-900">
                {categories.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No categories available
                  </p>
                ) : (
                  categories.map((cat) => {
                    const categoryId = cat._id || cat.id;
                    const isSelected = selectedCategories.includes(categoryId);
                    return (
                      <label
                        key={categoryId}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCategory(categoryId)}
                          className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 dark:bg-zinc-700 dark:border-zinc-600"
                        />
                        <span className="text-sm text-gray-900 dark:text-white">
                          {cat.name}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                placeholder="Latitude"
                type="number"
                step="any"
                {...register("lat")}
              />
              <input
                className="rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                placeholder="Longitude"
                type="number"
                step="any"
                {...register("lng")}
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors text-sm sm:text-base"
            >
              Create Entry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminEntries;
