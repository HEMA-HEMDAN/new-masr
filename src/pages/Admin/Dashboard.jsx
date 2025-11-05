import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminUsersApi, categoriesApi, entriesApi } from "../../api/client";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    categories: 0,
    entries: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const [usersRes, categoriesRes, entriesRes] = await Promise.all([
          adminUsersApi.list(),
          categoriesApi.list(),
          entriesApi.list(),
        ]);

        if (mounted) {
          setStats({
            users:
              usersRes?.data?.data?.length ||
              usersRes?.data?.length ||
              Array.isArray(usersRes?.data)
                ? usersRes.data.length
                : 0,
            categories:
              categoriesRes?.data?.data?.length ||
              categoriesRes?.data?.length ||
              Array.isArray(categoriesRes?.data)
                ? categoriesRes.data.length
                : 0,
            entries:
              entriesRes?.data?.data?.length ||
              entriesRes?.data?.length ||
              Array.isArray(entriesRes?.data)
                ? entriesRes.data.length
                : 0,
          });
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load statistics");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loader />;
  if (error)
    return (
      <ErrorState message={error} onRetry={() => window.location.reload()} />
    );

  const statCards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: "👥",
      link: "/admin/users",
      color: "bg-blue-500 dark:bg-blue-600",
    },
    {
      title: "Total Categories",
      value: stats.categories,
      icon: "📁",
      link: "/admin/categories",
      color: "bg-emerald-500 dark:bg-emerald-600",
    },
    {
      title: "Total Entries",
      value: stats.entries,
      icon: "📝",
      link: "/admin/entries",
      color: "bg-purple-500 dark:bg-purple-600",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        Admin Dashboard
      </h1>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {statCards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div
                className={`${card.color} w-12 h-12 rounded-lg flex items-center justify-center text-2xl`}
              >
                {card.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/admin/users"
            className="px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-center transition-colors"
          >
            Manage Users
          </Link>
          <Link
            to="/admin/categories"
            className="px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-center transition-colors"
          >
            Manage Categories
          </Link>
          <Link
            to="/admin/entries"
            className="px-4 py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium text-center transition-colors"
          >
            Manage Entries
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
