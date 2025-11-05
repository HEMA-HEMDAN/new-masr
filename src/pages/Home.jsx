import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { categoriesApi, entriesApi } from "../api/client";
import CategoryCard from "../components/CategoryCard";
import EntryCard from "../components/EntryCard";
import Loader from "../components/Loader";

const Home = () => {
  const heroRef = useRef(null);
  const [featuredCategories, setFeaturedCategories] = useState([]);
  const [featuredEntries, setFeaturedEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
      );
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadFeatured = async () => {
      try {
        const [catRes, entRes] = await Promise.all([
          categoriesApi.list(),
          entriesApi.list(),
        ]);
        if (mounted) {
          const cats = catRes?.data?.data || catRes?.data || [];
          const ents = entRes?.data?.data || entRes?.data || [];
          setFeaturedCategories(cats.slice(0, 3));
          setFeaturedEntries(ents.slice(0, 6));
        }
      } catch (e) {
        if (mounted && !e.__isCancelled) {
          console.error("Failed to load featured content", e);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadFeatured();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <section
        ref={heroRef}
        className="text-center py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-gradient-to-b from-gray-100 to-white dark:from-zinc-900 dark:to-black transition-colors duration-200"
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
          Egyptian Heritage
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8 sm:mb-10 text-base sm:text-lg max-w-2xl mx-auto px-4">
          Discover the rich history and culture of ancient Egypt through
          categories, entries, and track your learning progress.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-white transition-colors text-center"
            to="/categories"
          >
            Browse Categories
          </Link>
          <Link
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-gray-800 dark:bg-zinc-700 hover:bg-gray-700 dark:hover:bg-zinc-600 font-semibold text-white transition-colors text-center"
            to="/entries"
          >
            Explore Entries
          </Link>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : (
        <>
          {featuredCategories.length > 0 && (
            <section className="py-6 sm:py-8 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Featured Categories
                </h2>
                <Link
                  to="/categories"
                  className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 text-sm transition-colors"
                >
                  View All →
                </Link>
              </div>
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {featuredCategories.map((c) => (
                  <CategoryCard key={c._id || c.id} category={c} />
                ))}
              </div>
            </section>
          )}

          {featuredEntries.length > 0 && (
            <section className="py-6 sm:py-8 px-4 sm:px-6 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-2">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  Featured Entries
                </h2>
                <Link
                  to="/entries"
                  className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 text-sm transition-colors"
                >
                  View All →
                </Link>
              </div>
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {featuredEntries.map((e) => (
                  <EntryCard key={e._id || e.id} entry={e} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
