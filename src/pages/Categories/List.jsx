import React, { useEffect, useState } from "react";
import { categoriesApi } from "../../api/client";
import CategoryCard from "../../components/CategoryCard";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const CategoriesList = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
  if (!items?.length)
    return (
      <div className="p-6 text-center text-gray-500 dark:text-gray-400">
        No categories found
      </div>
    );

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        Categories
      </h1>
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <CategoryCard key={c._id || c.id} category={c} />
        ))}
      </div>
    </div>
  );
};

export default CategoriesList;
