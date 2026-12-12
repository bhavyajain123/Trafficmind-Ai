from datetime import datetime,timedelta


class TrainingScheduler:


    def __init__(self,interval_days=7):


        self.interval_days=interval_days

        self.last_training_time=None

        def record_training(self,training_time=None):

            self.last_training_time=(
                training_time or datetime.now()
            )

            def get_next_training_time(self):


                if self.last_training_time is None:
                    return None

                return(
                    self.last_training_time
                    + timedelta(days=self.interval_days)
                )

            def is_training_due(self,current_time=None):

                current_time=current_time or datetime.now()

                next_time=self.get_next_training_time()

                if next_time is None:
                    return True

                return current_time>=next_time

            def get_schedule_status(self,current_time=None):
                next_time=self.get_next_training_time()

                return{
                    "interval_days":self.interval_days,
                    "last_training_time":(
                        self.last_training_time.isoformat()
                        if self.last_training_time else None
                    ),
                    "next_training_time":(
                        next_time.isoformat()
                        if next_time else None
                    ),
                    "training_due":self.is_training_due(current_time)
                }


            if __name__=="__main__":

                scheduler=TrainingScheduler(
                    interval_days=7
                )


                scheduler.record_training()

                print(
                    scheduler.get_schedule_status()
                )