
import Incident from "../models/Incident.js";
import User from "../models/User.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const populateIncident = (query) =>
  query
    .populate("reportedBy", "name email")
    .populate("assignedOfficer", "name email");

const createIncident = async (data, userId) => {
  const incident = await Incident.create({
    ...data,
    reportedBy: userId,
  });

  return populateIncident(Incident.findById(incident._id));
};

const getIncidents = async (user) => {
  const filter = {};

  if (user.role === "citizen") {
    filter.reportedBy = user._id;
  }

  if (user.role === "trafficOfficer") {
    filter.assignedOfficer = user._id;
  }

  return populateIncident(
    Incident.find(filter).sort({ createdAt: -1 })
  );
};

const getIncidentById = async (incidentId, user) => {
  const incident = await populateIncident(
    Incident.findById(incidentId)
  );

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  if (
    user.role === "citizen" &&
    incident.reportedBy?._id.toString() !== user._id.toString()
  ) {
    throw createError("You cannot access this incident", 403);
  }

  if (
    user.role === "trafficOfficer" &&
    incident.assignedOfficer?._id.toString() !== user._id.toString()
  ) {
    throw createError("You cannot access this incident", 403);
  }

  return incident;
};

const updateIncidentStatus = async (incidentId, status, user) => {
  const incident = await Incident.findById(incidentId);

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  if (
    user.role === "trafficOfficer" &&
    incident.assignedOfficer?.toString() !== user._id.toString()
  ) {
    throw createError("You are not assigned to this incident", 403);
  }

  if (!["verified", "inProgress", "resolved", "rejected"].includes(status)) {
    throw createError("Invalid incident status", 400);
  }

  incident.status = status;
  incident.resolvedAt = status === "resolved" ? new Date() : null;

  await incident.save();

  return populateIncident(Incident.findById(incident._id));
};

const assignOfficer = async (incidentId, officerId) => {
  const incident = await Incident.findById(incidentId);

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  const officer = await User.findOne({
    _id: officerId,
    role: "trafficOfficer",
    isActive: true,
  });

  if (!officer) {
    throw createError("Valid active traffic officer not found", 404);
  }

  incident.assignedOfficer = officer._id;
  incident.status = "assigned";

  await incident.save();

  return populateIncident(Incident.findById(incident._id));
};

const deleteIncident = async (incidentId) => {
  const incident = await Incident.findByIdAndDelete(incidentId);

  if (!incident) {
    throw createError("Incident not found", 404);
  }

  return incident;
};

export {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncidentStatus,
  assignOfficer,
  deleteIncident,
};
