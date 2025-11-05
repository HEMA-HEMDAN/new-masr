import axios from "axios";
import {
  getCachedRequest,
  setCachedRequest,
  createRequestKey,
} from "../utils/requestCache";
import { getCached, setCached, createCacheKey } from "../utils/cache";

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "https://masr-server.fly.dev/api/v1";

if (!import.meta.env.VITE_API_BASE_URL) {
  console.warn(
    "VITE_API_BASE_URL not set, using default: https://masr-server.fly.dev/api/v1"
  );
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Error accessing localStorage:", error);
  }

  // Check cache for GET requests
  if (config.method?.toUpperCase() === "GET") {
    const cacheKey = createCacheKey(config.url || "", config.params || {});
    const cached = getCached(cacheKey);
    if (cached) {
      return Promise.reject({ __isCached: true, data: cached });
    }

    // Deduplication is now handled in the wrapped API methods
  }

  // Add AbortController support
  const controller = new AbortController();
  config.signal = controller.signal;
  config.__abortController = controller;

  return config;
});

// Wrap axios methods to store promises for deduplication
const originalGet = api.get.bind(api);
const originalPost = api.post.bind(api);
const originalPut = api.put.bind(api);
const originalDelete = api.delete.bind(api);

const wrapRequest = (method, originalMethod) => {
  return function (...args) {
    const config = args[args.length - 1] || {};
    const url = args[0];

    // Only handle GET requests for deduplication
    if (method === "get" && url) {
      const requestKey = createRequestKey("GET", url, config.params || {});
      const existingRequest = getCachedRequest(requestKey);

      if (existingRequest) {
        return existingRequest;
      }

      // Create and store the promise
      const promise = originalMethod.apply(this, args);
      setCachedRequest(requestKey, promise);
      return promise;
    }

    return originalMethod.apply(this, args);
  };
};

api.get = wrapRequest("get", originalGet);
api.post = wrapRequest("post", originalPost);
api.put = wrapRequest("put", originalPut);
api.delete = wrapRequest("delete", originalDelete);

api.interceptors.response.use(
  (resp) => {
    // Cache successful GET responses
    if (resp.config?.method?.toUpperCase() === "GET") {
      const cacheKey = createCacheKey(
        resp.config.url || "",
        resp.config.params || {}
      );
      setCached(cacheKey, resp.data);
    }
    return resp;
  },
  (error) => {
    // Handle cached responses
    if (error.__isCached) {
      return Promise.resolve({ data: error.data, __isCached: true });
    }

    // Handle deduplicated requests
    if (error.__isDeduped) {
      return error.promise;
    }

    // Handle AbortError (cancelled requests)
    if (axios.isCancel(error) || error.name === "AbortError") {
      return Promise.reject({
        __isCancelled: true,
        message: "Request cancelled",
      });
    }

    const response = error?.response;
    const message =
      response?.data?.message ||
      response?.data?.error ||
      error.message ||
      "Request failed";
    return Promise.reject({
      status: response?.status,
      data: response?.data,
      message,
    });
  }
);

// Auth endpoints
export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  me: () => api.get("/auth/me"),
  updateMe: (payload) => api.put("/auth/me", payload),
  deleteMe: () => api.delete("/auth/me"),
};

// Catalog endpoints
export const categoriesApi = {
  list: () => api.get("/categories"),
  byId: (id) => api.get(`/categories/${id}`),
  create: (payload) => api.post("/categories", payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const entriesApi = {
  list: () => api.get("/entries"),
  byId: (id) => api.get(`/entries/${id}`),
  byCategory: (categoryId) => api.get(`/categories/${categoryId}/entries`),
  create: (payload) => api.post("/entries", payload),
  update: (id, payload) => api.put(`/entries/${id}`, payload),
  remove: (id) => api.delete(`/entries/${id}`),
};

export const progressApi = {
  mine: () => api.get("/progress"),
  toggle: (entryId) => api.post(`/progress/${entryId}`),
};

export const adminUsersApi = {
  list: () => api.get("/auth"),
  byId: (userId) => api.get(`/auth/${userId}`),
  update: (userId, payload) => api.put(`/auth/${userId}`, payload),
  remove: (userId) => api.delete(`/auth/${userId}`),
};
