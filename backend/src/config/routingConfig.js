
const routingConfig = {
    baseUrl: process.env.OSRM_BASE_URL || "https://router.project-osrm.org",
    profile: "driving",
    alternatives: 3,
    overview: "full",
    geometries: "geojson",
    steps: true,
    continueStraight: false
};

export default routingConfig;
