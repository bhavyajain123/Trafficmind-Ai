import routingConfig from "../config/routingConfig.js";
import Junction from "../models/Junction.js";
import Traffic from "../models/Traffic.js";
import RoadClosure from "../models/RoadClosure.js";

export const getJunctionCoordinates = async (junctionId) => {
    if (!junctionId || typeof junctionId !== "string") {
        const error = new Error("Valid junction ID is required");
        error.statusCode = 400;
        throw error;
    }

    const junction = await Junction.findOne({
        junctionId: junctionId.toUpperCase().trim(),
        status: "active",
        isActive: true
    }).select("junctionId name location");

    if (!junction) {
        const error = new Error(
            `Active junction not found: ${junctionId}`
        );
        error.statusCode = 404;
        throw error;
    }

    return {
        junctionId: junction.junctionId,
        name: junction.name,
        latitude: junction.location.latitude,
        longitude: junction.location.longitude
    };
};

const createError= (message, statusCode= 500)=>{
    const error= new Error(message);
    error.statusCode= statusCode;
    return error;
};

const validateCoordinates=(latitude, longitude, label)=>{
    if(
         typeof latitude !== "number" ||
        typeof longitude !== "number" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ){
        throw createError(`invalid${label} coordinates`,400 );
    }
};

export const fetchRoutesFromOSRM = async ({
    source, destination
}) => {
    validateCoordinates(source.latitude, source.longitude,"source");

     validateCoordinates(
        destination.latitude,
        destination.longitude,
        "destination");

         const coordinates = [
        `${source.longitude},${source.latitude}`,
        `${destination.longitude},${destination.latitude}`
    ].join(";");

    const url = new URL(
        `/route/v1/${routingConfig.profile}/${coordinates}`,
        routingConfig.baseUrl
    );

    url.searchParams.set("alternatives", String(routingConfig.alternatives));
    url.searchParams.set("overview", routingConfig.overview);
    url.searchParams.set("geometries", routingConfig.geometries);
    url.searchParams.set("steps", String(routingConfig.steps));
    url.searchParams.set(
        "continue_straight",
        String(routingConfig.continueStraight)
    );

    let response;

    try {
        response = await fetch(url, {
            signal: AbortSignal.timeout(15000)
        });
    } catch (error) {
        throw createError(
            "Routing service is unavailable. Please try again later.",
            503
        );
    }

if (!response.ok) {
    const errorBody = await response.text();

    console.error("OSRM HTTP STATUS:", response.status);
    console.error("OSRM ERROR RESPONSE:", errorBody);
    console.error("OSRM REQUEST URL:", url.toString());

    throw createError(
        `Routing provider returned HTTP ${response.status}`,
        502
    );
}

    const result = await response.json();

    if (result.code !== "Ok" || !result.routes?.length) {
        throw createError(
            "No route found between the selected locations",
            404
        );
    }

    return result.routes.map((route, index) => ({
        routeId: index + 1,
        distanceMeters: route.distance,
        distanceKm: Number((route.distance / 1000).toFixed(2)),
        durationSeconds: route.duration,
        durationMinutes: Math.ceil(route.duration / 60),
        geometry: route.geometry,
        legs: route.legs
    }));
};




export const getRoutesBetweenJunctions = async ({
    sourceJunctionId,
    destinationJunctionId
}) => {
    if (!sourceJunctionId || !destinationJunctionId) {
        const error = new Error(
            "Source and destination junction IDs are required"
        );
        error.statusCode = 400;
        throw error;
    }

    if (
        sourceJunctionId.toUpperCase().trim() ===
        destinationJunctionId.toUpperCase().trim()
    ) {
        const error = new Error(
            "Source and destination junctions must be different"
        );
        error.statusCode = 400;
        throw error;
    }

   
    const [source, destination] = await Promise.all([
        getJunctionCoordinates(sourceJunctionId),
        getJunctionCoordinates(destinationJunctionId)
    ]);

   
    const routes = await fetchRoutesFromOSRM({
        source,
        destination
    });

    
    const optimization = await optimizeRouteOptions(routes);

 
    return {
        source: {
            junctionId: source.junctionId,
            name: source.name,
            latitude: source.latitude,
            longitude: source.longitude
        },

        destination: {
            junctionId: destination.junctionId,
            name: destination.name,
            latitude: destination.latitude,
            longitude: destination.longitude
        },

        totalRoutes: routes.length,

        optimization
    };
};


const EARTH_RADIUS_METERS = 6371000;
const JUNCTION_ROUTE_RADIUS_METERS = 100;

const toRadians = (degrees) => degrees * Math.PI / 180;

// Distance between two geographic coordinates
const haversineDistance = (lat1, lon1, lat2, lon2) => {
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return 2 * EARTH_RADIUS_METERS *
        Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Check whether a junction is close to a route
const isJunctionNearRoute = (junction, geometry) => {
    const coordinates = geometry?.coordinates || [];

    return coordinates.some(([longitude, latitude]) => {
        return haversineDistance(
            junction.location.latitude,
            junction.location.longitude,
            latitude,
            longitude
        ) <= JUNCTION_ROUTE_RADIUS_METERS;
    });
};

// Fetch latest traffic reading for each junction
const getLatestTrafficByJunction = async (junctionIds) => {
    if (!junctionIds.length) return new Map();

    const latestTraffic = await Traffic.aggregate([
        {
            $match: {
                junction: { $in: junctionIds }
            }
        },
        {
            $sort: {
                predictionTime: -1
            }
        },
        {
            $group: {
                _id: "$junction",
                congestionLevel: { $first: "$congestionLevel" },
                vehicleCount: { $first: "$vehicleCount" },
                averageSpeed: { $first: "$averageSpeed" },
                predictionTime: { $first: "$predictionTime" }
            }
        }
    ]);

    return new Map(
        latestTraffic.map((item) => [
            item._id.toString(),
            item
        ])
    );
};


export const optimizeRouteOptions = async (routes) => {
    const now = new Date();

    const activeClosures = await RoadClosure.find({
        status: "active",
        startTime: { $lte: now },
        expectedEndTime: { $gt: now }
    }).populate("affectedJunctions", "location name junctionId");

    const junctions = await Junction.find({
        status: "active",
        isActive: true
    }).select("_id name junctionId location");

    const trafficMap = await getLatestTrafficByJunction(
        junctions.map((junction) => junction._id)
    );

    const evaluatedRoutes = routes.map((route) => {
        const routeJunctions = junctions.filter((junction) =>
            isJunctionNearRoute(junction, route.geometry)
        );

        const closureHits = activeClosures.filter((closure) =>
            closure.affectedJunctions.some((closedJunction) =>
                routeJunctions.some((junction) =>
                    junction._id.equals(closedJunction._id)
                )
            )
        );

        const trafficDetails = routeJunctions.map((junction) => {
            const traffic = trafficMap.get(junction._id.toString());

            return {
                junctionId: junction.junctionId,
                junctionName: junction.name,
                congestionLevel: traffic?.congestionLevel || "unknown",
                averageSpeed: traffic?.averageSpeed ?? null
            };
        });

        const congestionPenalty = trafficDetails.reduce((total, item) => {
            if (item.congestionLevel === "high") return total + 15;
            if (item.congestionLevel === "medium") return total + 7;
            if (item.congestionLevel === "low") return total;

            return total + 2;
        }, 0);

        const closurePenalty = closureHits.length > 0 ? 1000000 : 0;

        const optimizationScore =
            route.durationMinutes + congestionPenalty + closurePenalty;

        return {
            ...route,
            optimizationScore,
            isBlocked: closureHits.length > 0,
            closureWarnings: closureHits.map((closure) => ({
                roadName: closure.roadName,
                reason: closure.reason,
                startLocation: closure.startLocation,
                endLocation: closure.endLocation
            })),
            trafficDetails,
            nearbyJunctionCount: routeJunctions.length
        };
    });

    const availableRoutes = evaluatedRoutes
        .filter((route) => !route.isBlocked)
        .sort((a, b) => a.optimizationScore - b.optimizationScore);

    return {
        routesEvaluated: evaluatedRoutes.length,
        blockedRoutes: evaluatedRoutes.filter((route) => route.isBlocked).length,
        bestRoute: availableRoutes[0] || null,
        alternativeRoutes: availableRoutes.slice(1),
        message: availableRoutes.length
            ? "Routes optimized successfully"
            : "No route available without crossing a known active road closure"
    };
};
