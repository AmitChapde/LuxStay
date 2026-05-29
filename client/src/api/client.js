const API_URL = import.meta.env.VITE_API_URL 

const friendlyErrorText = (message) => {
  if (!message) return 'Something went wrong';
  return message
    .replace(/guest\.phone with value .* fails to match the required pattern: \/\^\[0-9\]\{10,15\}\$\//, 'Phone number should contain digits only, without country code or + sign.')
    .replace(/guest\.phone .* required pattern.*/, 'Phone number should contain digits only, without country code or + sign.')
    .replace(/checkIn cannot be in the past/, 'Check-in date cannot be in the past.')
    .replace(/Validation failed\.?\s*/i, '')
    .trim();
};

export const apiRequest = async (path, options = {}) => {
  const token = localStorage.getItem('trinity_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = Array.isArray(data.errors) ? data.errors.map(friendlyErrorText).filter(Boolean) : [];
    const message = details.length ? details.join(' ') : friendlyErrorText(data.message);
    const error = new Error(message || 'Something went wrong');
    error.status = response.status;
    error.details = details;
    throw error;
  }

  return data;
};
