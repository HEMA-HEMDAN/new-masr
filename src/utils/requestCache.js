// Request deduplication - prevents duplicate simultaneous requests
const pendingRequests = new Map();

export const getCachedRequest = (key) => {
  return pendingRequests.get(key);
};

export const setCachedRequest = (key, promise) => {
  if (promise && typeof promise.then === "function") {
    pendingRequests.set(key, promise);
    promise
      .then(() => pendingRequests.delete(key))
      .catch(() => pendingRequests.delete(key));
  }
  return promise;
};

export const createRequestKey = (method, url, params = {}) => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {});
  return `${method}:${url}:${JSON.stringify(sortedParams)}`;
};
