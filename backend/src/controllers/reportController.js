
import { getReportOverview,getIncidentReport,getTrafficReport,getEmergencyReport,getAccidentReport} from "../services/reportService.js";

export const getReportOverviewController = async (req, res, next) => {
    try {
        const report = await getReportOverview(req.query);

        return res.status(200).json({
            success: true,
            message: "Report overview fetched successfully",
            data: { report }
        });
    } catch (error) {
        next(error);
    }
};


export const getIncidentReportController = async (req, res, next) => {
    try {
        const report = await getIncidentReport(req.query);

        return res.status(200).json({
            success: true,
            message: "Incident report fetched successfully",
            data: report
        });
    } catch (error) {
        next(error);
    }
};

export const getTrafficReportController = async (req, res, next) => {
    try {
        const report = await getTrafficReport(req.query);

        return res.status(200).json({
            success: true,
            message: "Traffic report fetched successfully",
            data: report
        });
    } catch (error) {
        next(error);
    }
};


export const getEmergencyReportController = async (req, res, next) => {
    try {
        const report = await getEmergencyReport(req.query);

        return res.status(200).json({
            success: true,
            message: "Emergency report fetched successfully",
            data: report
        });
    } catch (error) {
        next(error);
    }
};


export const getAccidentReportController = async (req, res, next) => {
    try {
        const report = await getAccidentReport(req.query);

        return res.status(200).json({
            success: true,
            message: "Accident report fetched successfully",
            data: report
        });
    } catch (error) {
        next(error);
    }
};
