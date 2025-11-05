import React from "react";
import { Link } from "react-router-dom";

const CategoryCard = ({ category }) => {
  const coverImage =
    category?.coverImage ||
    `https://images.unsplash.com/photo-1539650116574-75c0c6d73a0e?w=400&h=300&fit=crop&q=80`;

  return (
    <Link
      to={`/categories/${category._id || category.id}`}
      className="group relative overflow-hidden rounded-lg bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all duration-300 shadow-sm hover:shadow-md"
    >
      <div className="aspect-video overflow-hidden">
        <img
          src={coverImage}
          alt={category.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://images.unsplash.com/photo-1539650116574-75c0c6d73a0e?w=400&h=300&fit=crop&q=80`;
          }}
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1 text-gray-900 dark:text-white">
          {category.name}
        </h3>
        {category.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
            {category.description}
          </p>
        )}
      </div>
    </Link>
  );
};

export default CategoryCard;
