import React, { useEffect, useState } from "react";
import { entriesApi } from "../../api/client";
import EntryCard from "../../components/EntryCard";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const EntriesList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadEntries = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await entriesApi.list();
        if (mounted) {
          setItems(data?.data || data || []);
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

  if (loading) return <Loader />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setLoading(true);
          entriesApi
            .list()
            .then(({ data }) => setItems(data?.data || data || []))
            .catch((e) => setError(e?.message || "Failed to load entries"))
            .finally(() => setLoading(false));
        }}
      />
    );
  if (!items?.length)
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400">
        No entries found
      </div>
    );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        All Entries
      </h1>
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => (
          <EntryCard key={e._id || e.id} entry={e} />
        ))}
      </div>
    </div>
  );
};

export default EntriesList;
