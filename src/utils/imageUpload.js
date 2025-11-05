import axios from "axios";

/**
 * Uploads an image file to imgbb API and returns the display URL
 * @param {File} file - The image file to upload
 * @returns {Promise<string>} - The display URL of the uploaded image
 * @throws {Error} - If upload fails
 */
export const uploadImage = async (file) => {
  const uploadUrl = import.meta.env.VITE_API_IMAGE_UPLOAD_URL;
  const apiKey = import.meta.env.VITE_API_IMAGE_UPLOAD_KEY;

  if (!uploadUrl || !apiKey) {
    throw new Error(
      "Image upload configuration missing. Please check VITE_API_IMAGE_UPLOAD_URL and VITE_API_IMAGE_UPLOAD_KEY environment variables."
    );
  }

  if (!file) {
    throw new Error("No file provided");
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image");
  }

  // Create FormData
  const formData = new FormData();
  formData.append("image", file);

  // Build URL with query params
  const url = `${uploadUrl}?key=${apiKey}`;

  try {
    const response = await axios.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    // Check if response is successful
    if (response.data?.success && response.data?.data?.display_url) {
      return response.data.data.display_url;
    } else {
      throw new Error(
        response.data?.error?.message || "Failed to upload image"
      );
    }
  } catch (error) {
    if (error.response) {
      // Server responded with error
      const errorMessage =
        error.response.data?.error?.message ||
        error.response.data?.message ||
        "Failed to upload image";
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request made but no response
      throw new Error("Network error. Please check your connection.");
    } else {
      // Something else happened
      throw new Error(error.message || "Failed to upload image");
    }
  }
};
