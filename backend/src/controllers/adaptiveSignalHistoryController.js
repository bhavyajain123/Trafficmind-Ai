
import AdaptiveSignalHistory from "../models/AdaptiveSignalHistory.js";

export const saveAdaptiveSignalHistory = async (req, res, next) => {
  try {
    const {
      result,
      junctionName = "Current Junction",
      junction = null,
    } = req.body;

    if (
      !result ||
      !Array.isArray(result.approaches) ||
      result.approaches.length !== 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid adaptive signal recommendation is required",
      });
    }

    const history = await AdaptiveSignalHistory.create({
      user: req.user._id,
      junctionName,
      junction: junction || null,
      mode: result.mode || "simulated_adaptive",
      optimization_method: result.optimization_method,
      hardware_connected: result.hardware_connected ?? false,
      cycle_seconds: result.cycle_seconds,
      yellow_seconds: result.yellow_seconds,
      approaches: result.approaches,
    });

    return res.status(201).json({
      success: true,
      message: "Adaptive signal history saved successfully",
      history,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdaptiveSignalHistory = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      100
    );

    const [history, total] = await Promise.all([
      AdaptiveSignalHistory.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      AdaptiveSignalHistory.countDocuments({
        user: req.user._id,
      }),
    ]);

    return res.status(200).json({
      success: true,
      count: history.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      history,
    });
  } catch (error) {
    next(error);
  }
};
