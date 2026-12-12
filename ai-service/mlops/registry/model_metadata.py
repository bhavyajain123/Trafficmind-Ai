from datetime import datetime

class ModelMetadata:

    @staticmethod
    def create(
        model_name,
        version,
        model_path,
        metrics=None,
        descriptions=""
    ):

        metadata={
            "model_name":model_name,
            "version":version,
            "model_path":model_path,
            "description":description,
            "metrics": metrics or {},
            "created_at":datetime.now().isoformat(),
            "status":"registered"
        }

        return metadata

    @staticmethod
    def update_status(metadata,status):


        allowed_statuses=[
            "registered",
            "testing",
            "approved",
            "production",
            "archived"
        ]


        if status not in allowed_statuses:
            raise ValueError("Invalid model status")


        metadata["status"]=status
        metadata["updated_at"]=(
            datetime.now().isoformat()
        )

        return metadata

    @staticmethod
    def display(metadata):

        print("\nModel Metadata")

        for key,value in metdata.items():

            print(f"{key}:{value}")

            if __name__=="__main__":

                metadata=ModelMetadata.create(
                    model_name="traffic_xgboost",
                    version="v1",
                    model_path="ml/artifacts/xgboost_model.joblib",
                    metrics={
                        "mae":4.5,
                        "rmse":6.2
                    },
                    description="Traffic forecasting model"
                )

                ModelMetadata.display(metadata)