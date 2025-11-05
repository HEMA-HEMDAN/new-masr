import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { adminUsersApi } from "../../api/client";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const AdminUsers = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    let mounted = true;

    const loadUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await adminUsersApi.list();
        if (mounted) {
          setItems(data?.data || data || []);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load users");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      mounted = false;
    };
  }, []);

  const startEdit = (user) => {
    setEditingId(user._id || user.id);
    setValue("name", user.name);
    setValue("email", user.email);
    setValue("role", user.role || "user");
  };

  const cancelEdit = () => {
    setEditingId(null);
    reset();
  };

  const onUpdate = async (values, userId) => {
    try {
      await adminUsersApi.update(userId, values);
      toast.success("User updated");
      setEditingId(null);
      reset();
      await loadUsers();
    } catch (e) {
      toast.error(e?.message || "Update failed");
    }
  };

  const onDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await adminUsersApi.remove(userId);
      toast.success("User deleted");
      await loadUsers();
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
          adminUsersApi
            .list()
            .then(({ data }) => setItems(data?.data || data || []))
            .catch((e) => setError(e?.message || "Failed to load users"))
            .finally(() => setLoading(false));
        }}
      />
    );

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        Users Management
      </h1>
      <div className="space-y-3 sm:space-y-4">
        {items.map((u) => {
          const userId = u._id || u.id;
          const isEditing = editingId === userId;
          const isViewing = viewingId === userId;

          return (
            <div
              key={userId}
              className="p-4 sm:p-6 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700"
            >
              {isEditing ? (
                <form
                  onSubmit={handleSubmit((values) => onUpdate(values, userId))}
                  className="space-y-3 sm:space-y-4"
                >
                  <input
                    className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                    placeholder="Name"
                    {...register("name", { required: true })}
                  />
                  <input
                    className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                    placeholder="Email"
                    type="email"
                    {...register("email", { required: true })}
                  />
                  <select
                    className="w-full rounded-lg bg-gray-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 p-2.5 sm:p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm sm:text-base"
                    {...register("role", { required: true })}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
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
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                        {u.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                        {u.email}
                      </p>
                      <span className="text-xs uppercase text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-zinc-700 px-2 py-1 rounded mt-2 inline-block">
                        {u.role || "user"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setViewingId(isViewing ? null : userId)}
                        className="px-3 sm:px-4 py-2 rounded-lg bg-gray-100 dark:bg-zinc-700 hover:bg-gray-200 dark:hover:bg-zinc-600 text-gray-700 dark:text-gray-300 text-sm font-medium transition-colors"
                      >
                        {isViewing ? "Hide" : "View"}
                      </button>
                      <button
                        onClick={() => startEdit(u)}
                        className="px-3 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(userId)}
                        className="px-3 sm:px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {isViewing && (
                    <div className="mt-4 p-3 sm:p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg text-sm space-y-2 border border-gray-200 dark:border-zinc-700">
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="text-gray-500 dark:text-gray-400 font-medium">
                          ID:
                        </span>{" "}
                        <span className="font-mono text-xs">{userId}</span>
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="text-gray-500 dark:text-gray-400 font-medium">
                          Created:
                        </span>{" "}
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : "N/A"}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
      {items.length === 0 && (
        <div className="text-center text-gray-500 dark:text-gray-400 py-8 sm:py-12">
          No users found
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
