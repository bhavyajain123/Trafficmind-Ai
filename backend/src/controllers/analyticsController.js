
import {
    getAnalyticsOverview,
    getIncidentAnalytics,
    getTrafficAnalytics,
    getEmergencyAnalytics,
    getAccidentAnalytics,
    getJunctionAnalytics,
    getAnalyticsTrends
} from "../services/analyticsService.js";

export const getAnalyticsOverviewController = async (req, res, next) => {
    try { const data = await getAnalyticsOverview(req.query);

        res.status(200).json({success: true,message: "Analytics overview fetched successfully", data});
    } catch (error) {
        next(error);
    }
};

export const getIncidentAnalyticsController = async (req, res, next) => {
    try {
        const data = await getIncidentAnalytics(req.query);

        res.status(200).json({success: true,message: "Incident analytics fetched successfully",data});
    } catch (error) {
        next(error);
    }
};

export const getTrafficAnalyticsController = async (req, res, next) => {
    try {
        const data = await getTrafficAnalytics(req.query);

        res.status(200).json({
            success: true,
            message: "Traffic analytics fetched successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getEmergencyAnalyticsController = async (req, res, next) => {
    try {
        const data = await getEmergencyAnalytics(req.query);

        res.status(200).json({
            success: true,
            message: "Emergency analytics fetched successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getAccidentAnalyticsController = async (req, res, next) => {
    try {
        const data = await getAccidentAnalytics(req.query);

        res.status(200).json({
            success: true,
            message: "Accident analytics fetched successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getJunctionAnalyticsController = async (req, res, next) => {
    try {
        const data = await getJunctionAnalytics(req.query);

        res.status(200).json({
            success: true,
            message: "Junction analytics fetched successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};

export const getAnalyticsTrendsController = async (req, res, next) => {
    try {
        const data = await getAnalyticsTrends(req.query);

        res.status(200).json({
            success: true,
            message: "Analytics trends fetched successfully",
            data
        });
    } catch (error) {
        next(error);
    }
};
