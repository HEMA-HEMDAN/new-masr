import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { categoriesApi, entriesApi } from "../../api/client";
import EntryCard from "../../components/EntryCard";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const CategoryDetail = () => {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [cRes, eRes] = await Promise.all([
          categoriesApi.byId(id),
          entriesApi.byCategory(id),
        ]);
        if (mounted) {
          setCategory(cRes?.data?.data || cRes?.data);
          setEntries(eRes?.data?.data || eRes?.data || []);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load category");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <Loader />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError(null);
          setLoading(true);
          Promise.all([categoriesApi.byId(id), entriesApi.byCategory(id)])
            .then(([cRes, eRes]) => {
              setCategory(cRes?.data?.data || cRes?.data);
              setEntries(eRes?.data?.data || eRes?.data || []);
            })
            .catch((e) => setError(e?.message || "Failed to load category"))
            .finally(() => setLoading(false));
        }}
      />
    );
  if (!category) return <ErrorState message="Category not found" />;

  const coverImage =
    category?.coverImage ??
    `https://images.unsplash.com/photo-1539650116574-75c0c6d73a0e?w=1200&h=400&fit=crop&q=80`;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <div className="aspect-video max-h-64 sm:max-h-96 overflow-hidden rounded-lg mb-4 sm:mb-6">
          <img
            src={coverImage}
            alt={category.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.target.src = `https://images.unsplash.com/photo-1539650116574-75c0c6d73a0e?w=1200&h=400&fit=crop&q=80`;
            }}
          />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-gray-900 dark:text-white">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-3xl">
            {category.description}
          </p>
        )}
      </div>

      <div>
        <h2 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-gray-900 dark:text-white">
          Entries ({entries.length})
        </h2>
        {entries.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8 sm:py-12">
            No entries in this category yet
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((e) => (
              <EntryCard key={e._id || e.id} entry={e} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetail;
