import axios from "axios";
import { serverConnection } from "./serverConnection";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 90_000,
});

api.interceptors.request.use(async (config) => {
  const isLogin = config.url === "/auth/login";
  const finish = serverConnection.beginRequest(isLogin);
  config.ameFinish = finish;
  try {
    await serverConnection.ensureReady();
    if (config.signal?.aborted) throw new axios.CanceledError();
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  } catch (error) {
    finish();
    // No business request was sent when the health check failed.
    throw error;
  }
});

api.interceptors.response.use(
  (response) => {
    response.config.ameFinish?.();
    serverConnection.markResponse();
    return response;
  },
  (error) => {
    const config = error.config;
    config?.ameFinish?.();
    const status = error.response?.status;
    if (config && !axios.isCancel(error)) {
      if (!error.response || [502, 503, 504].includes(status)) {
        const isWrite = !["get", "head", "options"].includes((config.method || "get").toLowerCase());
        const isLogin = config.url === "/auth/login";
        serverConnection.markUnavailable(
          "Connection interrupted. Check the server and try again.",
          isWrite && !isLogin,
        );
      } else {
        serverConnection.markResponse();
      }
    }
    if (status === 401 && config?.url !== "/auth/login") {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

export default api;
