
import cron from "node-cron";
import Traffic from "../models/Traffic.js";
import Junction from "../models/Junction.js";

let trafficJobTask = null;
let isMonitoring = false;

const STALE_THRESHOLD_MINUTES = 15;

const getJunctionHealth = (traffic, staleCutoff) => {
    if (!traffic) {
        return "unmonitored";
    }

    const recordTime = new Date(
        traffic.predictionTime
    ).getTime();

const now = Date.now();

if (
    !Number.isFinite(recordTime) ||
    recordTime < staleCutoff.getTime() ||
    recordTime > now
) {
    return "warning";
}

    switch (traffic.congestionLevel) {
        case "high":
            return "critical";

        case "medium":
            return "warning";

        case "low":
            return "healthy";

default:
    return "warning";
    }
};

export const runTrafficMonitoring = async () => {
    if (isMonitoring) {
        console.log(
            "[Traffic Job] Previous execution still running. Skipping this run."
        );
        return null;
    }

    isMonitoring = true;
    const startTime = Date.now();

    try {
        console.log("[Traffic Job] Monitoring started");

        const activeJunctions = await Junction.find({
            isActive: true
        }).select("_id junctionId name");

        const junctionIds = activeJunctions.map(
            junction => junction._id
        );

        const latestTrafficRecords = junctionIds.length > 0
            ? await Traffic.aggregate([
                {
                    $match: {
                        junction: { $in: junctionIds }
                    }
                },
                {
                    $sort: {
                        predictionTime: -1,
                        createdAt: -1
                    }
                },
                {
                    $group: {
                        _id: "$junction",
                        latestRecord: { $first: "$$ROOT" }
                    }
                }
            ])
            : [];

        const trafficMap = new Map(
            latestTrafficRecords.map(item => [
                item._id.toString(),
                item.latestRecord
            ])
        );

        const staleCutoff = new Date(
            Date.now() - STALE_THRESHOLD_MINUTES * 60 * 1000
        );

        const healthSummary = {
            healthy: 0,
            warning: 0,
            critical: 0,
            unmonitored: 0
        };

        const junctionHealth = activeJunctions.map(junction => {
            const traffic = trafficMap.get(
                junction._id.toString()
            ) || null;

            const health = getJunctionHealth(
                traffic,
                staleCutoff
            );

            healthSummary[health]++;

            return {
                junctionId: junction.junctionId,
                junctionName: junction.name,
                health,
                congestionLevel: traffic?.congestionLevel || null,
                vehicleCount: traffic?.vehicleCount ?? null,
                averageSpeed: traffic?.averageSpeed ?? null,
                lastPredictionTime:
                    traffic?.predictionTime || null
            };
        });

        const freshTrafficRecords = latestTrafficRecords.filter(
            item => {
                const recordTime = new Date(
                    item.latestRecord.predictionTime
                ).getTime();

                return (
                    Number.isFinite(recordTime) &&
                    recordTime >= staleCutoff.getTime()
                );
            }
        );

        const staleJunctions = latestTrafficRecords.filter(
            item => {
                const recordTime = new Date(
                    item.latestRecord.predictionTime
                ).getTime();

                return (
                    !Number.isFinite(recordTime) ||
                    recordTime < staleCutoff.getTime()
                );
            }
        );

        const summary = {
            totalJunctions: activeJunctions.length,
            monitoredJunctions: latestTrafficRecords.length,
            freshJunctions: freshTrafficRecords.length,
            staleJunctions: staleJunctions.length,
            unmonitoredJunctions:
                activeJunctions.length - latestTrafficRecords.length,
            staleThresholdMinutes: STALE_THRESHOLD_MINUTES,

            low: 0,
            medium: 0,
            high: 0,

            alerts: 0,

            health: healthSummary,
            status: "success"
        };

       
        for (const item of freshTrafficRecords) {
            const level = item.latestRecord.congestionLevel;

            if (Object.hasOwn(summary, level)) {
                summary[level]++;
            }
        }

    
        const highCongestion = freshTrafficRecords.filter(
            item => item.latestRecord.congestionLevel === "high"
        );

        summary.alerts = highCongestion.length;

        if (staleJunctions.length > 0) {
            console.warn(
                `[Traffic Job] STALE DATA ALERT: ${staleJunctions.length} junction(s)`
            );
        }

        if (highCongestion.length > 0) {
            console.warn(
                `[Traffic Job] HIGH CONGESTION ALERT: ${highCongestion.length} junction(s)`
            );
        }

      
        console.log("[Traffic Job] Junction Health Report:");

        for (const junction of junctionHealth) {
            console.log({
                junctionId: junction.junctionId,
                junctionName: junction.junctionName,
                health: junction.health,
                congestionLevel: junction.congestionLevel
            });
        }

        summary.executionTimeMs = Date.now() - startTime;

        console.log(
            "[Traffic Job] Monitoring completed successfully"
        );

        console.log(
            "[Traffic Job] Health Summary:",
            healthSummary
        );

        console.log("[Traffic Job] Summary:", summary);

        return {
            ...summary,
            junctionHealth
        };

    } catch (error) {
        console.error("[Traffic Job] Monitoring failed:", {
            message: error.message,
            time: new Date().toISOString()
        });

        throw error;

    } finally {
        isMonitoring = false;
    }
};

export const startTrafficJob = () => {
    if (trafficJobTask) {
        console.log("[Traffic Job] Already running");
        return;
    }

    trafficJobTask = cron.schedule(
        "*/5 * * * *",
        async () => {
            try {
                await runTrafficMonitoring();
            } catch (error) {
                console.error(
                    "[Traffic Job] Scheduled execution failed:",
                    error.message
                );
            }
        },
        {
            noOverlap: true
        }
    );

    console.log("[Traffic Job] Scheduled every 5 minutes");
};

export const stopTrafficJob = () => {
    if (!trafficJobTask) {
        console.log("[Traffic Job] No active scheduled job");
        return;
    }

    trafficJobTask.stop();
    trafficJobTask = null;

    console.log("[Traffic Job] Stopped");
};
