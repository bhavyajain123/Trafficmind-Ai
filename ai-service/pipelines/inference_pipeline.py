class InferencePipeline:

    def __init__(
        self,
        detection_pipeline=None,
        forecasting_pipeline=None,
        optimization_pipeline=None
    ):

        self.detection_pipeline = detection_pipeline
        self.forecasting_pipeline = forecasting_pipeline
        self.optimization_pipeline = optimization_pipeline

    def run_detection(self, frame):

        if self.detection_pipeline is None:
            raise RuntimeError(
                "Detection pipeline not configured"
            )

        return self.detection_pipeline.process_frame(
            frame
        )

    def run_forecasting(self, data):

        if self.forecasting_pipeline is None:
            raise RuntimeError(
                "Forecasting pipeline not configured"
            )

        return self.forecasting_pipeline.predict(
            data
        )

    def run_optimization(self, traffic_state):

        if self.optimization_pipeline is None:
            raise RuntimeError(
                "Optimization pipeline not configured"
            )

        return self.optimization_pipeline.optimize(
            traffic_state
        )