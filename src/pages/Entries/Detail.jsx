import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { entriesApi, progressApi } from "../../api/client";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/Loader";
import ErrorState from "../../components/ErrorState";

const EntryDetail = () => {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    let mounted = true;
    let abortController = null;

    const loadEntry = async () => {
      setLoading(true);
      setError(null);

      try {
        // Create abort controller for this request
        abortController = new AbortController();
        const { data } = await entriesApi.byId(id);

        if (mounted) {
          setEntry(data?.data || data);
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          setError(e?.message || "Failed to load entry");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadEntry();

    return () => {
      mounted = false;
      if (abortController) {
        abortController.abort();
      }
    };
  }, [id]);

  const toggleProgress = async () => {
    if (!token) return toast.info("Login to track progress");
    try {
      await progressApi.toggle(id);
      toast.success("Progress updated");
    } catch (e) {
      toast.error(e?.message || "Failed to update progress");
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
          entriesApi
            .byId(id)
            .then(({ data }) => setEntry(data?.data || data))
            .catch((e) => setError(e?.message || "Failed to load entry"))
            .finally(() => setLoading(false));
        }}
      />
    );
  if (!entry) return <ErrorState message="Entry not found" />;

  const images = entry?.images || [];
  const defaultImage =
    "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=800&h=600&fit=crop&q=80";

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
        {entry.title}
      </h1>

      {images.length > 0 && (
        <div className="mb-4 sm:mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {images.slice(0, 4).map((img, idx) => (
              <div
                key={idx}
                className="aspect-video overflow-hidden rounded-lg"
              >
                <img
                  src={img}
                  alt={`${entry.title} ${idx + 1}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = defaultImage;
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {entry.description && (
        <div className="mb-4 sm:mb-6">
          <p className="text-gray-700 dark:text-gray-300 text-base sm:text-lg leading-relaxed">
            {entry.description}
          </p>
        </div>
      )}

      {entry.location && (
        <div className="mb-4 sm:mb-6 p-4 bg-gray-100 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 font-medium">
            Location
          </p>
          <p className="text-gray-800 dark:text-gray-300 text-sm">
            Lat: {entry.location.lat}, Lng: {entry.location.lng}
          </p>
          {entry.location.lat && entry.location.lng && (
            <a
              href={`https://www.google.com/maps?q=${entry.location.lat},${entry.location.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 text-sm mt-2 inline-block transition-colors"
            >
              View on Google Maps →
            </a>
          )}
        </div>
      )}

      <button
        onClick={toggleProgress}
        className="w-full sm:w-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-white transition-colors text-sm sm:text-base"
      >
        {token ? "Mark as Completed" : "Login to Track Progress"}
      </button>
    </div>
  );
};

export default EntryDetail;
