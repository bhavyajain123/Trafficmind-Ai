import Incident from "../models/Incident.js";
import User from "../models/User.js";

const getAdminDashboard = async()=>{
        const [totalIncidents,resolvedIncidents,pendingIncidents,activeOfficers,
        severityStats,
        statusStats,
        recentIncidents
    ] = await Promise.all([

        Incident.countDocuments(),
        Incident.countDocuments({
            status: "resolved"
        }),

        Incident.countDocuments({
            status: {$in: ["reported", "verified", "assigned", "inProgress"]}
        }),

        User.countDocuments({role: "trafficOfficer",isActive: true}),
        Incident.aggregate([
            {$group: { _id: "$severity", count: { $sum: 1 }}}
        ]),

        Incident.aggregate([
            {
                $group: { _id: "$status",count: { $sum: 1 }}
            }
        ]),

        Incident.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("reportedBy", "name email")
            .populate("assignedOfficer", "name email")
    ]);

    return {
        overview: {totalIncidents,resolvedIncidents,pendingIncidents,activeOfficers},
        severityStats,
        statusStats,
        recentIncidents
    };
};

const getOfficerDashboard= async(officerId)=>{
    const[totalAssigned, pendingIncidents, inProgressIncidents, resolvedIncidents, severityStats, recentIncidents]= await Promise.all([

        Incident.countDocuments({ assignedOfficer: officerId}),

        Incident.countDocuments({
            assignedOfficer: officerId,
            status:{$in :["assigned","verified"]}
        }),
        Incident.countDocuments({
            assignedOfficer: officerId,
            status:"inProgress"
        }),
        Incident.countDocuments({
            assignedOfficer:officerId,
            status:"resolved"
        }),
        Incident.aggregate([
            {
                $match:{assignedOfficer:officerId}
            },
            {$group:{
                _id:"$severity",
                count:{$sum:1}
            }}
        ]),

        Incident.find({
            assignedOfficer:officerId
        })
        .sort({createdAt:-1})
        .limit(5)
        .populate("reportedBy","name email")

    ]);

    return{
        overview:{
            totalAssigned,
            pendingIncidents,
            inProgressIncidents,
            resolvedIncidents
        },
        severityStats,
        recentIncidents
    };
};


const getCitizenDashboard = async (citizenId) => {

    const [
        totalReported,
        pendingIncidents,
        resolvedIncidents,
        recentIncidents
    ] = await Promise.all([

        Incident.countDocuments({
            reportedBy: citizenId
        }),

        Incident.countDocuments({
            reportedBy: citizenId,
            status: {
                $in: ["reported", "verified", "assigned", "inProgress"]
            }
        }),

        Incident.countDocuments({
            reportedBy: citizenId,
            status: "resolved"
        }),

        Incident.find({
            reportedBy: citizenId
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("assignedOfficer", "name email")
    ]);

    return {
        overview: {
            totalReported,
            pendingIncidents,
            resolvedIncidents
        },
        recentIncidents
    };
};

export {
    getAdminDashboard,
    getOfficerDashboard,
    getCitizenDashboard
};