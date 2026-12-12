
const errorMiddleware = (err, req, res, next) => {
   
    console.error("Route:", req.method, req.originalUrl);
    console.error("Message:", err.message);
    console.error("Stack:", err.stack);
    

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? "Internal server error"
            : err.message
    });
};

export default errorMiddleware;
