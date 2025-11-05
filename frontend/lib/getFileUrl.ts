const getFileUrl = (file: string | { path?: string } | null | undefined) => {
  if (!file) {
    return "";
  }
  
  // Handle object format with path property
  const filePath = typeof file === "string" ? file : file.path || "";
  
  if (!filePath) {
    return "";
  }

  // Use NEXT_PUBLIC_ASSETS_URL if available, otherwise fallback to NEXT_PUBLIC_API_URL
  const backendUrl = process.env.NEXT_PUBLIC_ASSETS_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  // Remove /api if present
  const url = backendUrl.replace(/\/api$/, "");
  
  // If file already starts with http, return as is
  if (filePath.startsWith("http")) {
    return filePath;
  }
  
  // If file starts with /, prepend base URL
  if (filePath.startsWith("/")) {
    return `${url}${filePath}`;
  }
  
  // Otherwise, prepend base URL with /
  return `${url}/${filePath}`;
};

export default getFileUrl;
