import axios from 'axios';
import toast from 'react-hot-toast';

// Create Axios instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '', // Configurable via environment variables (empty by default to utilize proxies)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Enable cookie sharing globally for cross-origin / same-origin requests
api.defaults.withCredentials = true;

// Response Interceptor: Global Error Handling (401, 409, etc.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    let message = 'An error occurred. Please try again.';
    if (error.response?.data) {
      if (typeof error.response.data === 'string') {
        message = error.response.data;
      } else if (typeof error.response.data === 'object') {
        message = error.response.data.message || error.response.data.error || JSON.stringify(error.response.data);
      }
    } else if (error.message) {
      message = error.message;
    }

    if (status === 401) {
      toast.error('Session expired or unauthorized. Please log in.', {
        id: 'unauthorized-toast',
      });
      // Clear storage
      localStorage.removeItem('bookmystay_role');
      localStorage.removeItem('bookmystay_email');

      // Dispatch event to context
      window.dispatchEvent(new Event('auth-unauthorized'));
    } else if (status === 409) {
      toast.error('Oops! Someone just booked this room. Please select another.', {
        id: 'conflict-toast',
      });
    } else if (status === 403) {
      toast.error('Access Denied. You do not have permissions to access this page.');
    } else {
      // Generic error toast
      toast.error(message || 'An error occurred. Please try again.');
    }

    return Promise.reject(error);
  }
);
