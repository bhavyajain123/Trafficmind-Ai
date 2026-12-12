
import { env } from "../config/environment.js";

const AI_SERVICE_URL = env.aiServiceUrl.replace(/\/+$/, "");

const callAI = async (endpoint, payload = null) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
      method: payload ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json"
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      signal: controller.signal
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.detail || result.message || `AI service error: ${response.status}`
      );
    }

    return result;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("AI service request timed out");
    }

    throw new Error(error.message || "Unable to connect to AI service");
  } finally {
    clearTimeout(timeout);
  }
};

export const aiService = {
  async health() {
    return callAI("/api/v1/health/");
  },

  async forecastTraffic(features) {
    return callAI("/api/v1/forecast/predict", features);
  },

  async detectVehicles(payload) {
    return callAI("/api/v1/detection/vehicles", payload);
  },

  async analyzeDensity(payload) {
    return callAI("/api/v1/density/analyze", payload);
  },

  async trackVehicles(payload) {
    return callAI("/api/v1/tracking/update", payload);
  },

  async processVideo(payload) {
    return callAI("/api/v1/video/process", payload);
  }
};
