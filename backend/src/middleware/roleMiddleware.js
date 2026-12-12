const authorizeRoles = (...roles) => (req, res, next) => {
   
    const isUserAdminRoute = req.baseUrl.includes("/users");
    if (req.method === "GET" && !isUserAdminRoute) {
        return next();
    }

   
    if (req.user && roles.includes(req.user.role)) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action"
    });
};

export default authorizeRoles;