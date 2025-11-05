import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { progressApi } from "../../api/client";
import EntryCard from "../../components/EntryCard";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const MyProgress = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadProgress = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await progressApi.mine();
        if (mounted) {
          setItems(data?.data || data || []);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load progress");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadProgress();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Loader />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setLoading(true);
          progressApi
            .mine()
            .then(({ data }) => setItems(data?.data || data || []))
            .catch((e) => setError(e?.message || "Failed to load progress"))
            .finally(() => setLoading(false));
        }}
      />
    );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        My Progress
      </h1>
      {items.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">
            You haven't completed any entries yet.
          </p>
          <Link
            to="/entries"
            className="px-4 sm:px-6 py-2 sm:py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white inline-block transition-colors text-sm sm:text-base"
          >
            Explore Entries
          </Link>
        </div>
      ) : (
        <>
          <p className="text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 text-sm sm:text-base">
            You've completed {items.length} entr
            {items.length === 1 ? "y" : "ies"}
          </p>
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((e) => (
              <EntryCard key={e._id || e.id} entry={e} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyProgress;
