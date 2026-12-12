class RetrainingTrigger:


    def __init__(
    self,
max_mae=10.0,
max_drift_score=0.2
    ):


        self.max_mae=self.max_mae
        self.max_drift_score=self.max_drift_score


        def check_performance(self,current_mae):

            return current_mae>sself.max_mae


        def check_data_drift(self,drift_score):

            return drfit_score>=self.max_drift_score


        def should_retrain(
                self,
                current_mae,
                drift_score
        ):


            performance_issue=self.check_performance(
                current_mae
            )

            drift_issue=self.check_data_drift(
                drift_score
            )

            trigger=(
                performance_issue or drift_issue
            )


            return{
                "retraining_required":trigger,
                "performance_issue":performance_issue,
                "data_drift_issue":drift_issue
            }


        if __name__=="__main__":


            trigger=RetrainingTrigger(
                max_mae=10,
                max_drift_score=0.2
            )

            result=trigger.should_retrain(
                current_mae=15,
                drift_score=0.25
            )

            print(result)