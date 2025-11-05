import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { categoriesApi } from "../../api/client";
import { uploadImage } from "../../utils/imageUpload";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const AdminCategories = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [uploadingCoverImage, setUploadingCoverImage] = useState(false);
  const [uploadingEditCoverImage, setUploadingEditCoverImage] = useState({});
  const createFileInputRef = useRef(null);
  const editFileInputRefs = useRef({});
  const { register, handleSubmit, reset, setValue, watch } = useForm();
  const coverImageUrl = watch("coverImage");

  useEffect(() => {
    let mounted = true;

    const loadCategories = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await categoriesApi.list();
        if (mounted) {
          setItems(data?.data || data || []);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load categories");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const startEdit = (category) => {
    setEditingId(category._id || category.id);
    setValue("name", category.name);
    setValue("description", category.description || "");
    setValue("coverImage", category.coverImage || "");
  };

  const handleCoverImageUpload = async (
    file,
    isEdit = false,
    categoryId = null
  ) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Set uploading state
    if (isEdit && categoryId) {
      setUploadingEditCoverImage((prev) => ({ ...prev, [categoryId]: true }));
    } else {
      setUploadingCoverImage(true);
    }

    try {
      const url = await uploadImage(file);
      setValue("coverImage", url);
      toast.success("Image uploaded successfully");

      // Clear file input
      if (isEdit && categoryId && editFileInputRefs.current[categoryId]) {
        editFileInputRefs.current[categoryId].value = "";
      } else if (createFileInputRef.current) {
        createFileInputRef.current.value = "";
      }
    } catch (error) {
      toast.error(error.message || "Failed to upload image");
    } finally {
      if (isEdit && categoryId) {
        setUploadingEditCoverImage((prev) => {
          const newState = { ...prev };
          delete newState[categoryId];
          return newState;
        });
      } else {
        setUploadingCoverImage(false);
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setUploadingEditCoverImage({});
    reset();
  };

  const loadCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await categoriesApi.list();
      setItems(data?.data || data || []);
    } catch (e) {
      setError(e?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const onCreate = async (values) => {
    try {
      await categoriesApi.create(values);
      toast.success("Category created");
      reset();
      setUploadingCoverImage(false);
      if (createFileInputRef.current) {
        createFileInputRef.current.value = "";
      }
      await loadCategories();
    } catch (e) {
      toast.error(e?.message || "Create failed");
    }
  };

  const onUpdate = async (values, categoryId) => {
    try {
      await categoriesApi.update(categoryId, values);
      toast.success("Category updated");
      setEditingId(null);
      setUploadingEditCoverImage({});
      reset();
      await loadCategories();
    } catch (e) {
      toast.error(e?.message || "Update failed");
    }
  };

  const onDelete = async (categoryId) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;
    try {
      await categoriesApi.remove(categoryId);
      toast.success("Category deleted");
      await loadCategories();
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
          categoriesApi
            .list()
            .then(({ data }) => setItems(data?.data || data || []))
            .catch((e) => setError(e?.message || "Failed to load categories"))
            .finally(() => setLoading(false));
        }}
      />
    );

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        Categories Management
      </h1>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            All Categories
          </h2>
          <div className="space-y-3 sm:space-y-4">
            {items.map((c) => {
              const categoryId = c._id || c.id;
              const isEditing = editingId === categoryId;

              return (
                <div
                  key={categoryId}
                  className="p-4 sm:p-6 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700"
                >
                  {isEditing ? (
                    <form
                      onSubmit={handleSubmit((values) =>
                        onUpdate(values, categoryId)
                      )}
                      className="space-y-3 sm:space-y-4"
                    >
                      <input
                        className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                        placeholder="Name"
                        {...register("name", { required: true })}
                      />
                      <textarea
                        className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base resize-y"
                        placeholder="Description"
                        rows={3}
                        {...register("description")}
                      />
                      <div className="space-y-2">
                        <input
                          ref={(el) =>
                            (editFileInputRefs.current[categoryId] = el)
                          }
                          type="file"
                          accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleCoverImageUpload(file, true, categoryId);
                            }
                          }}
                          className="hidden"
                          id={`edit-cover-image-${categoryId}`}
                          disabled={uploadingEditCoverImage[categoryId]}
                        />
                        <label
                          htmlFor={`edit-cover-image-${categoryId}`}
                          className={`block cursor-pointer rounded-lg border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-sm sm:text-base text-center transition-colors ${
                            uploadingEditCoverImage[categoryId]
                              ? "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                              : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {uploadingEditCoverImage[categoryId] ? (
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
                            "Choose Cover Image File"
                          )}
                        </label>
                        {watch("coverImage") && (
                          <div className="relative">
                            <img
                              src={watch("coverImage")}
                              alt="Cover preview"
                              className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-zinc-700"
                              onError={(e) => {
                                e.target.src =
                                  "https://via.placeholder.com/400x300?text=Image+Not+Found";
                              }}
                            />
                          </div>
                        )}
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
                          {c.name}
                        </h3>
                        {c.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                            {c.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(c)}
                          className="px-3 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onDelete(categoryId)}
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
              No categories found
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Create Category
          </h2>
          <form
            onSubmit={handleSubmit(onCreate)}
            className="bg-white dark:bg-zinc-800 p-4 sm:p-6 rounded-lg space-y-3 sm:space-y-4 border border-gray-200 dark:border-zinc-700"
          >
            <input
              className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
              placeholder="Name"
              {...register("name", { required: true })}
            />
            <textarea
              className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base resize-y"
              placeholder="Description"
              rows={4}
              {...register("description")}
            />
            <div className="space-y-2">
              <input
                ref={createFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleCoverImageUpload(file, false);
                  }
                }}
                className="hidden"
                id="create-cover-image"
                disabled={uploadingCoverImage}
              />
              <label
                htmlFor="create-cover-image"
                className={`block cursor-pointer rounded-lg border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-sm sm:text-base text-center transition-colors ${
                  uploadingCoverImage
                    ? "bg-gray-300 dark:bg-zinc-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    : "bg-gray-50 dark:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
                }`}
              >
                {uploadingCoverImage ? (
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
                  "Choose Cover Image File"
                )}
              </label>
              {coverImageUrl && (
                <div className="relative">
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-zinc-700"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/400x300?text=Image+Not+Found";
                    }}
                  />
                </div>
              )}
            </div>
            <button
              type="submit"
              className="w-full px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors text-sm sm:text-base"
            >
              Create Category
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminCategories;
