
import { useState, useCallback } from "react";
import axios from "axios";
import useAuth from "./useAuth";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const useQueue = () => {
  const { token } = useAuth();

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch queue
  const fetchQueue = useCallback(
    async (doctorId, date) => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(
          `${API_URL}/tokens/queue`,
          {
            params: {
              doctorId,
              date,
            },
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const queueData =
          response.data.tokens ||
          response.data.data?.tokens ||
          response.data.data ||
          [];

        setQueue(queueData);

        return queueData;
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to fetch queue"
        );

        throw err;
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  // Call next patient
  const callNextPatient = async (tokenId) => {
    try {
      const response = await axios.patch(
        `${API_URL}/tokens/${tokenId}/call`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to call next patient"
      );

      throw err;
    }
  };

  // Update token status
  const updateTokenStatus = async (tokenId, status) => {
    try {
      const response = await axios.patch(
        `${API_URL}/tokens/${tokenId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update token status"
      );

      throw err;
    }
  };

  return {
    queue,
    loading,
    error,
    fetchQueue,
    callNextPatient,
    updateTokenStatus,
    setQueue,
  };
};

export default useQueue;
