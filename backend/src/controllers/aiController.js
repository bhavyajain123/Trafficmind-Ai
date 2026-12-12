
import { env } from "../config/environment.js";
import { createPrediction } from "../services/predictionService.js";
import { emitAdaptiveSignalUpdate } from "../sockets/signalSocket.js";
import { Readable } from "node:stream";

       
export const getAIHealth = async (req, res) => {
    try {
        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/health/`,
            {
                method: "GET",
                signal: AbortSignal.timeout(5000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(503).json({
                success: false,
                message: "AI service is unavailable",
                aiService: data
            });
        }

        const io = req.app.get("io");

if (io) {
    emitAdaptiveSignalUpdate(io, data);
}

        return res.status(200).json({
            success: true,
            message: "AI service connected successfully",
            aiService: data
        });

    } catch (error) {
        return res.status(503).json({
            success: false,
            message: "Unable to connect to AI service",
            error: error.message
        });
    }
};



export const detectVehicles = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a traffic image"
            });
        }

        const formData = new FormData();

        const imageBlob = new Blob(
            [req.file.buffer],
            { type: req.file.mimetype }
        );

        formData.append(
            "file",
            imageBlob,
            req.file.originalname
        );

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/detection/vehicles`,
            {
                method: "POST",
                body: formData,
                signal: AbortSignal.timeout(60000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Vehicle detection failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vehicle detection completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Detection Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process vehicle detection",
            error: error.message
        });
    }
};


export const detectPedestrians = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a traffic image"
            });
        }

        const formData = new FormData();

        const imageBlob = new Blob(
            [req.file.buffer],
            { type: req.file.mimetype }
        );

        formData.append(
            "file",
            imageBlob,
            req.file.originalname
        );

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/detection/pedestrians`,
            {
                method: "POST",
                body: formData,
                signal: AbortSignal.timeout(60000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Pedestrian detection failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Pedestrian detection completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Pedestrian Detection Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process pedestrian detection",
            error: error.message
        });
    }
};



export const analyzeDensity = async (req, res) => {
    try {
        const { detections, capacity, lane_count } = req.body;

        if (!Array.isArray(detections) || detections.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Valid vehicle detections are required"
            });
        }

        if (
            !Number.isFinite(Number(capacity)) ||
            Number(capacity) <= 0 ||
            !Number.isFinite(Number(lane_count)) ||
            Number(lane_count) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid capacity and lane_count are required"
            });
        }

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/density/analyze`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    detections,
                    capacity: Number(capacity),
                    lane_count: Number(lane_count)
                }),
                signal: AbortSignal.timeout(30000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Density analysis failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Traffic density analysis completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Density Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process traffic density",
            error: error.message
        });
    }
};

export const trackVehicles = async (req, res) => {
    try {
        const { detections } = req.body;

        if (!Array.isArray(detections)) {
            return res.status(400).json({
                success: false,
                message: "Valid vehicle detections are required"
            });
        }

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/tracking/update`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ detections }),
                signal: AbortSignal.timeout(30000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Vehicle tracking failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vehicle tracking completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Tracking Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process vehicle tracking",
            error: error.message
        });
    }
};

export const processVideo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a traffic video"
            });
        }

        const frameStride = Number(req.query.frame_stride ?? 2);

        if (
            !Number.isInteger(frameStride) ||
            frameStride < 1 ||
            frameStride > 20
        ) {
            return res.status(400).json({
                success: false,
                message: "frame_stride must be between 1 and 20"
            });
        }

        const formData = new FormData();

        const videoBlob = new Blob(
            [req.file.buffer],
            { type: req.file.mimetype }
        );

        formData.append(
            "file",
            videoBlob,
            req.file.originalname
        );

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/video/process?frame_stride=${frameStride}`,
            {
                method: "POST",
                body: formData,
                signal: AbortSignal.timeout(180000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Video tracking failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Video tracking completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Video Tracking Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process traffic video",
            error: error.message
        });
    }
};

const getTrafficLevel = (occupancy) => {
    if (occupancy < 20) return "low";
    if (occupancy < 45) return "medium";
    return "high";
};

export const forecastTraffic = async (req, res) => {
    try {
        const {
            junction,
            hour,
            day_of_week,
            is_weekend,
            month,
            vehicle_count,
            average_speed,
            occupancy,
            previous_traffic,
            capacity
        } = req.body;

        const requiredValues = [
            hour,
            day_of_week,
            is_weekend,
            month,
            vehicle_count,
            occupancy,
            capacity
        ];

        const validOptionalValue = (value) =>
            value === null ||
            value === undefined ||
            (Number.isFinite(Number(value)) && Number(value) >= 0);

        if (
            !/^[0-9a-fA-F]{24}$/.test(junction || "") ||
            requiredValues.some(
                value => value === undefined ||
                    value === null ||
                    !Number.isFinite(Number(value))
            ) ||
            Number(hour) < 0 || Number(hour) > 23 ||
            Number(day_of_week) < 0 || Number(day_of_week) > 6 ||
            ![0, 1].includes(Number(is_weekend)) ||
            Number(month) < 1 || Number(month) > 12 ||
            Number(vehicle_count) < 0 ||
            Number(occupancy) < 0 ||
            Number(occupancy) > 100 ||
            Number(capacity) <= 0 ||
            !validOptionalValue(average_speed) ||
            !validOptionalValue(previous_traffic)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid junction or traffic forecasting inputs"
            });
        }

        const payload = {
            hour: Number(hour),
            day_of_week: Number(day_of_week),
            is_weekend: Number(is_weekend),
            month: Number(month),
            vehicle_count: Number(vehicle_count),
            average_speed:
                average_speed == null ? null : Number(average_speed),
            occupancy: Number(occupancy),
            previous_traffic:
                previous_traffic == null ? null : Number(previous_traffic)
        };

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/forecast/predict`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(30000)
            }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Traffic forecasting failed",
                aiService: result
            });
        }

        const predictedVehicleCount = Number(
            result.predicted_vehicle_count
        );

        if (!Number.isFinite(predictedVehicleCount)) {
            throw new Error("Invalid prediction returned by AI service");
        }

        const currentLevel = getTrafficLevel(Number(occupancy));

        const predictedOccupancy = Math.min(
            100,
            (predictedVehicleCount / Number(capacity)) * 100
        );

        const predictedLevel = getTrafficLevel(predictedOccupancy);

        const missingInputs = [];

        if (average_speed == null) {
            missingInputs.push("average_speed");
        }

        if (previous_traffic == null) {
            missingInputs.push("previous_traffic");
        }

        const prediction = await createPrediction({
            junction,
            vehicleCount: Number(vehicle_count),
            averageSpeed:
                average_speed == null ? null : Number(average_speed),
            occupancy: Number(occupancy),
            trafficDensity: currentLevel,
            congestionLevel: currentLevel,
            predictedTraffic: predictedLevel,
            predictedVehicleCount,
            forecastStatus: "success",
            forecastError: "",
            forecastedAt: new Date(),
            predictionTime: new Date(),
            modelVersion: result.model || "RandomForestRegressor",
            source: "ml",
            remarks: missingInputs.length
                ? `Random Forest forecast. Missing inputs imputed: ${missingInputs.join(", ")}`
                : "Generated through TrafficMind AI traffic forecasting"
        });

        return res.status(200).json({
            success: true,
            message: "Traffic forecast generated and saved successfully",
            forecast: {
                predictedVehicleCount,
                predictedOccupancy: Number(predictedOccupancy.toFixed(2)),
                predictedTraffic: predictedLevel,
                model: result.model
            },
            inputCompleteness: result.input_completeness,
            missingFeaturesImputed: result.missing_features_imputed || [],
            prediction
        });

    } catch (error) {
        console.error("[AI Forecast Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to generate traffic forecast",
            error: error.message
        });
    }
};


export const optimizeSignalTiming = async (req, res) => {
    try {
        const {
            north_south,
            east_west,
            cycle_seconds = 90,
            yellow_seconds = 4,
            min_green = 10,
            max_green = 60
        } = req.body;

        if (
            !north_south ||
            !east_west ||
            !Array.isArray(north_south.detections) ||
            !Array.isArray(east_west.detections)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid North/South and East/West traffic data is required"
            });
        }

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/signal-optimization/recommend`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    north_south,
                    east_west,
                    cycle_seconds,
                    yellow_seconds,
                    min_green,
                    max_green
                }),
                signal: AbortSignal.timeout(30000)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Signal optimization failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Adaptive signal recommendations generated successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Signal Optimization Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to optimize signal timing",
            error: error.message
        });
    }
};

export const startLiveTraffic = async (req, res) => {
    try {
        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/video/live/start`,
            {
                method: "POST",
                signal: AbortSignal.timeout(10000)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("[Live Traffic Start Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to start live traffic monitoring"
        });
    }
};


export const stopLiveTraffic = async (req, res) => {
    try {
        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/video/live/stop`,
            {
                method: "POST",
                signal: AbortSignal.timeout(10000)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("[Live Traffic Stop Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to stop live traffic monitoring"
        });
    }
};


export const getLiveTrafficStatus = async (req, res) => {
    try {
        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/video/live/status`,
            {
                method: "GET",
                signal: AbortSignal.timeout(10000)
            }
        );

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        console.error("[Live Traffic Status Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to fetch live traffic status"
        });
    }
};


export const proxyLiveTrafficStream = async (req, res) => {
    try {
        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/video/live/stream`
        );

        if (!response.ok || !response.body) {
            return res.status(response.status || 503).json({
                success: false,
                message: "Live camera stream is unavailable"
            });
        }

        res.setHeader(
            "Content-Type",
            "multipart/x-mixed-replace; boundary=frame"
        );
        res.setHeader(
    "Cross-Origin-Resource-Policy",
    "cross-origin"
);

        res.setHeader("Cache-Control", "no-cache, no-store");
        res.setHeader("X-Accel-Buffering", "no");

        const stream = Readable.fromWeb(response.body);

        stream.on("error", (error) => {
            console.error("[Live Stream Proxy Error]", error);
            if (!res.destroyed) res.destroy(error);
        });

        res.on("close", () => {
            stream.destroy();
        });

        stream.pipe(res);

    } catch (error) {
        console.error("[Live Stream Error]", error);

        if (!res.headersSent) {
            return res.status(503).json({
                success: false,
                message: "Unable to connect to live camera stream"
            });
        }

        res.destroy(error);
    }
};


export const analyzeAccident = async (req, res) => {
    try {
        const payload = req.body;

        if (
            !payload ||
            typeof payload !== "object" ||
            Array.isArray(payload)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid accident analysis data is required"
            });
        }

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/accident-intelligence/analyze`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(30000)
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Accident intelligence analysis failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Accident intelligence analysis completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Accident Intelligence Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process accident intelligence analysis",
            error: error.message
        });
    }
};


export const analyzeEmergency = async (req, res) => {
    try {
        const payload = req.body;

        if (
            !payload ||
            typeof payload !== "object" ||
            Array.isArray(payload)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid emergency analysis data is required"
            });
        }

        const response = await fetch(
            `${env.aiServiceUrl}/api/v1/emergency-intelligence/analyze`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(30000)
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: "Emergency intelligence analysis failed",
                aiService: data
            });
        }

        return res.status(200).json({
            success: true,
            message: "Emergency intelligence analysis completed successfully",
            result: data
        });

    } catch (error) {
        console.error("[AI Emergency Intelligence Error]", error);

        return res.status(503).json({
            success: false,
            message: "Unable to process emergency intelligence",
            error: error.message
        });
    }
};


