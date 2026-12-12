
import Incident from "../models/Incident.js";
import Traffic from "../models/Traffic.js";
import Emergency from "../models/Emergency.js";
import Accident from "../models/Accident.js";

const getDateFilter = (query, field = "createdAt") => {
    const filter = {};

    if (query.startDate || query.endDate) {
        filter[field] = {};

        if (query.startDate) {
            const start = new Date(query.startDate);
            if (Number.isNaN(start.getTime())) {
                throw new Error("Invalid start date");
            }
            filter[field].$gte = start;
        }

        if (query.endDate) {
            const end = new Date(query.endDate);
            if (Number.isNaN(end.getTime())) {
                throw new Error("Invalid end date");
            }
            end.setHours(23, 59, 59, 999);
            filter[field].$lte = end;
        }
    }

    return filter;
};

const getPagination = (query) => {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

const buildPagination = (total, page, limit) => ({
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
});
export const getReportOverview = async (query = {}) => {
    const dateFilter = getDateFilter(query);

    const [
        totalIncidents,
        totalTrafficRecords,
        totalEmergencies,
        totalAccidents,
        resolvedIncidents,
        activeEmergencies,
        totalFatalities,
        totalInjuries
    ] = await Promise.all([
        Incident.countDocuments(dateFilter),
        Traffic.countDocuments(getDateFilter(query, "predictionTime")),
        Emergency.countDocuments(dateFilter),
        Accident.countDocuments(getDateFilter(query, "accidentDate")),
        Incident.countDocuments({ ...dateFilter, status: "resolved" }),
        Emergency.countDocuments({
            ...dateFilter,
            status: { $nin: ["resolved", "cancelled"] }
        }),
        Accident.aggregate([
            { $match: getDateFilter(query, "accidentDate") },
            { $group: { _id: null, total: { $sum: "$fatalities" } } }
        ]),
        Accident.aggregate([
            { $match: getDateFilter(query, "accidentDate") },
            { $group: { _id: null, total: { $sum: "$injuries" } } }
        ])
    ]);

    return {
        totalIncidents,
        totalTrafficRecords,
        totalEmergencies,
        totalAccidents,
        resolvedIncidents,
        activeEmergencies,
        totalFatalities: totalFatalities[0]?.total || 0,
        totalInjuries: totalInjuries[0]?.total || 0
    };
};


export const getIncidentReport = async (query = {}) => {
    const filter = {
        ...getDateFilter(query),
        ...(query.status && { status: query.status }),
        ...(query.severity && { severity: query.severity }),
        ...(query.incidentType && { incidentType: query.incidentType })
    };

    const { page, limit, skip } = getPagination(query);

    const [records, total, statusSummary] = await Promise.all([
        Incident.find(filter)
            .populate("reportedBy", "name email")
            .populate("assignedOfficer", "name email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Incident.countDocuments(filter),

        Incident.aggregate([
            { $match: filter },
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ])
    ]);

    return {
        records,
        statusSummary,
        pagination: buildPagination(total, page, limit)
    };
};


export const getTrafficReport = async (query = {}) => {
    const filter = {
        ...getDateFilter(query, "predictionTime"),
        ...(query.junction && { junction: query.junction }),
        ...(query.congestionLevel && {
            congestionLevel: query.congestionLevel
        }),
        ...(query.trafficDensity && {
            trafficDensity: query.trafficDensity
        })
    };

    const { page, limit, skip } = getPagination(query);

    const [records, total, summary] = await Promise.all([
        Traffic.find(filter)
            .populate("junction", "junctionId name")
            .sort({ predictionTime: -1 })
            .skip(skip)
            .limit(limit),

        Traffic.countDocuments(filter),

        Traffic.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalVehicles: { $sum: "$vehicleCount" },
                    averageSpeed: { $avg: "$averageSpeed" },
                    averageVehicleCount: { $avg: "$vehicleCount" }
                }
            }
        ])
    ]);

    return {
        records,
        summary: summary[0] || {
            totalVehicles: 0,
            averageSpeed: 0,
            averageVehicleCount: 0
        },
        pagination: buildPagination(total, page, limit)
    };
};


export const getEmergencyReport = async (query = {}) => {
    const filter = {
        ...getDateFilter(query),
        ...(query.status && { status: query.status }),
        ...(query.priority && { priority: query.priority }),
        ...(query.emergencyType && {
            emergencyType: query.emergencyType
        })
    };

    const { page, limit, skip } = getPagination(query);

    const [records, total, statusSummary] = await Promise.all([
        Emergency.find(filter)
            .populate("reportedBy", "name email")
            .populate("assignedOfficer", "name email")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Emergency.countDocuments(filter),

        Emergency.aggregate([
            { $match: filter },
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ])
    ]);

    return {
        records,
        statusSummary,
        pagination: buildPagination(total, page, limit)
    };
};

export const getAccidentReport = async (query = {}) => {
    const filter = {
        ...getDateFilter(query, "accidentDate"),
        ...(query.accidentType && {
            accidentType: query.accidentType
        }),
        ...(query.investigationStatus && {
            investigationStatus: query.investigationStatus
        })
    };

    const { page, limit, skip } = getPagination(query);

    const [records, total, summary] = await Promise.all([
        Accident.find(filter)
            .populate({
                path: "incident",
                select: "title incidentType severity status location"
            })
            .populate("reportedBy", "name email")
            .populate("investigatedBy", "name email")
            .sort({ accidentDate: -1 })
            .skip(skip)
            .limit(limit),

        Accident.countDocuments(filter),

        Accident.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalVehicles: { $sum: "$vehiclesInvolved" },
                    totalInjuries: { $sum: "$injuries" },
                    totalFatalities: { $sum: "$fatalities" }
                }
            }
        ])
    ]);

    return {
        records,
        summary: summary[0] || {
            totalVehicles: 0,
            totalInjuries: 0,
            totalFatalities: 0
        },
        pagination: buildPagination(total, page, limit)
    };
};
