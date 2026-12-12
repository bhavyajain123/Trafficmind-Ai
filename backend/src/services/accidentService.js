import Accident from "../models/Accident.js";
import Incident from "../models/Incident.js";

const createError= (message, statusCode)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

const canAccessIncident=(incident, user)=>{
    if(user.role==="admin") return true;

    if(user.role === "citizen" && incident.reportedBy.toString()=== user._id.toString()){
        return true;
    }
    if(user.role ==="trafficOfficer" && 
        incident.assignedOfficer?.toString() === user._id.toString()
    ){
        return true;
    }
    return false;
};

export const createAccident = async (data, user) => {
    const incident = await Incident.findById(data.incident);
    if (!incident) {throw createError("Linked incident not found", 404);}

    if (!canAccessIncident(incident, user)) {
        throw createError("You cannot access this incident", 403);
    }

    const existingAccident = await Accident.findOne({incident: data.incident});

    if (existingAccident) {
        throw createError("Accident record already exists for this incident", 409);
    }

    const accident = await Accident.create({...data,reportedBy: user._id});

    return accident;
};


export const getAccidents = async (user) => {
    let filter = {};

    if (user.role === "citizen") {
        filter.reportedBy = user._id;
    } else if (user.role === "trafficOfficer") {
        const assignedIncidents = await Incident.find({
            assignedOfficer: user._id
        }).select("_id");

        filter.incident = {$in: assignedIncidents.map((incident) => incident._id)};
    }
    return Accident.find(filter)
        .populate("incident")
        .populate("reportedBy", "name email role")
        .populate("investigatedBy", "name email")
        .sort({ createdAt: -1 });
};


export const getAccidentById = async (accidentId, user) => {
    const accident = await Accident.findById(accidentId)
        .populate("incident")
        .populate("reportedBy", "name email role")
        .populate("investigatedBy", "name email");

    if (!accident) {
        throw createError("Accident not found", 404);
    }

    if (!canAccessIncident(accident.incident, user)) {
        throw createError("You cannot access this accident", 403);
    }

    return accident;
};


export const updateAccidentInvestigation = async (
    accidentId,
    data,
    user
) => {
    const accident = await Accident.findById(accidentId).populate("incident");

    if (!accident) {
        throw createError("Accident not found", 404);
    }

    if (!canAccessIncident(accident.incident, user)) {
        throw createError("You cannot update this accident", 403);
    }

    if (user.role === "citizen") {
        throw createError("Only officers or admins can update investigations", 403);
    }

    if (data.investigationStatus !== undefined) {
        accident.investigationStatus = data.investigationStatus;
    }

    if (data.investigationNotes !== undefined) {
        accident.investigationNotes = data.investigationNotes;
    }

    accident.investigatedBy = user._id;
    await accident.save();

    return accident;
};