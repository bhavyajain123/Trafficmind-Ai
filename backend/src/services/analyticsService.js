
import Incident from "../models/Incident.js";
import Traffic from "../models/Traffic.js";
import Emergency from "../models/Emergency.js";
import Accident from "../models/Accident.js";

const getDateFilter = (query = {}, field = "createdAt") => {
    const filter = {};

    if (query.startDate || query.endDate) {
        filter[field] = {};

        if (query.startDate) {
            const start = new Date(query.startDate);

            if (Number.isNaN(start.getTime())) {
                const error = new Error("Invalid start date");
                error.statusCode = 400;
                throw error;
            }

            filter[field].$gte = start;
        }

        if (query.endDate) {
            const end = new Date(query.endDate);

            if (Number.isNaN(end.getTime())) {
                const error = new Error("Invalid end date");
                error.statusCode = 400;
                throw error;
            }

            end.setHours(23, 59, 59, 999);
            filter[field].$lte = end;
        }
    }

    return filter;
};


export const getAnalyticsOverview = async (query = {}) => {
    const [
        totalIncidents,
        totalTrafficRecords,
        totalEmergencies,
        totalAccidents,
        resolvedIncidents,
        activeEmergencies,
        accidentImpact
    ] = await Promise.all([
        Incident.countDocuments(getDateFilter(query, "createdAt")),
        Traffic.countDocuments(getDateFilter(query, "predictionTime")),
        Emergency.countDocuments(getDateFilter(query, "createdAt")),
        Accident.countDocuments(getDateFilter(query, "accidentDate")),

        Incident.countDocuments({
            ...getDateFilter(query, "createdAt"),
            status: "resolved"
        }),

        Emergency.countDocuments({
            ...getDateFilter(query, "createdAt"),
            status: { $nin: ["resolved", "cancelled"] }
        }),

        Accident.aggregate([
            { $match: getDateFilter(query, "accidentDate") },
            {
                $group: {
                    _id: null,
                    totalInjuries: { $sum: "$injuries" },
                    totalFatalities: { $sum: "$fatalities" }
                }
            }
        ])
    ]);

    return {
        totalIncidents,
        totalTrafficRecords,
        totalEmergencies,
        totalAccidents,
        resolvedIncidents,
        activeEmergencies,
        totalInjuries: accidentImpact[0]?.totalInjuries || 0,
        totalFatalities: accidentImpact[0]?.totalFatalities || 0
    };
};


export const getIncidentAnalytics = async (query = {}) => {
    const match = getDateFilter(query, "createdAt");

    const [status, severity, incidentTypes] = await Promise.all([
        Incident.aggregate([
            { $match: match },
            { $group: { _id: "$status", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Incident.aggregate([
            { $match: match },
            { $group: { _id: "$severity", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Incident.aggregate([
            { $match: match },
            { $group: { _id: "$incidentType", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ])
    ]);

    return { status, severity, incidentTypes };
};


export const getTrafficAnalytics = async (query = {}) => {
    const match = getDateFilter(query, "predictionTime");

    const [density, congestion, summary, sources] = await Promise.all([
        Traffic.aggregate([
            { $match: match },
            { $group: { _id: "$trafficDensity", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Traffic.aggregate([
            { $match: match },
            { $group: { _id: "$congestionLevel", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Traffic.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalRecords: { $sum: 1 },
                    totalVehicles: { $sum: "$vehicleCount" },
                    averageVehicles: { $avg: "$vehicleCount" },
                    averageSpeed: { $avg: "$averageSpeed" }
                }
            }
        ]),

        Traffic.aggregate([
            { $match: match },
            { $group: { _id: "$source", count: { $sum: 1 } } }
        ])
    ]);

    return {
        density,
        congestion,
        sources,
        summary: summary[0] || {
            totalRecords: 0,
            totalVehicles: 0,
            averageVehicles: 0,
            averageSpeed: 0
        }
    };
};


export const getEmergencyAnalytics = async (query = {}) => {
    const match = getDateFilter(query, "createdAt");

    const [status, priority, emergencyTypes] = await Promise.all([
        Emergency.aggregate([
            { $match: match },
            { $group: { _id: "$status", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Emergency.aggregate([
            { $match: match },
            { $group: { _id: "$priority", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]),

        Emergency.aggregate([
            { $match: match },
            { $group: { _id: "$emergencyType", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ])
    ]);

    return { status, priority, emergencyTypes };
};


export const getAccidentAnalytics = async (query = {}) => {
    const match = getDateFilter(query, "accidentDate");

    const [investigationStatus, accidentTypes, impact] = await Promise.all([
        Accident.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$investigationStatus",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]),

        Accident.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$accidentType",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]),

        Accident.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalAccidents: { $sum: 1 },
                    totalVehicles: { $sum: "$vehiclesInvolved" },
                    totalInjuries: { $sum: "$injuries" },
                    totalFatalities: { $sum: "$fatalities" }
                }
            }
        ])
    ]);

    return {
        investigationStatus,
        accidentTypes,
        impact: impact[0] || {
            totalAccidents: 0,
            totalVehicles: 0,
            totalInjuries: 0,
            totalFatalities: 0
        }
    };
};


export const getJunctionAnalytics = async (query = {}) => {
    const match = getDateFilter(query, "predictionTime");

    return Traffic.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$junction",
                totalRecords: { $sum: 1 },
                totalVehicles: { $sum: "$vehicleCount" },
                averageVehicles: { $avg: "$vehicleCount" },
                averageSpeed: { $avg: "$averageSpeed" },
                lowCongestion: {
                    $sum: {
                        $cond: [{ $eq: ["$congestionLevel", "low"] }, 1, 0]
                    }
                },
                mediumCongestion: {
                    $sum: {
                        $cond: [{ $eq: ["$congestionLevel", "medium"] }, 1, 0]
                    }
                },
                highCongestion: {
                    $sum: {
                        $cond: [{ $eq: ["$congestionLevel", "high"] }, 1, 0]
                    }
                }
            }
        },
        {
            $lookup: {
                from: "junctions",
                localField: "_id",
                foreignField: "_id",
                as: "junction"
            }
        },
        { $unwind: "$junction" },
        {
            $project: {
                _id: 0,
                junctionId: "$junction.junctionId",
                junctionName: "$junction.name",
                totalRecords: 1,
                totalVehicles: 1,
                averageVehicles: 1,
                averageSpeed: 1,
                lowCongestion: 1,
                mediumCongestion: 1,
                highCongestion: 1
            }
        },
        { $sort: { totalRecords: -1 } }
    ]);
};


export const getAnalyticsTrends = async (query = {}) => {
    const groupByDay = (dateField) => [
        { $match: getDateFilter(query, dateField) },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: `$${dateField}`
                    }
                },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ];

    const [incidents, traffic, emergencies, accidents] = await Promise.all([
        Incident.aggregate(groupByDay("createdAt")),
        Traffic.aggregate(groupByDay("predictionTime")),
        Emergency.aggregate(groupByDay("createdAt")),
        Accident.aggregate(groupByDay("accidentDate"))
    ]);

    return { incidents, traffic, emergencies, accidents };
};
