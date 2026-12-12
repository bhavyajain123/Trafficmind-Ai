class FixedTimePolicy:


    def __init__(self,phases=4,green_time=30):

        self.phases=phases
        self.green_time=green_time
        self.current_phase=0
        self.timer=0

        def select_action(self,state=None):

            self.timer +=1

            if self.timer>=self.green_time:

                self.current_phase=(
                    self.current_phase + 1
                )% self.phases

                self.timer=0
                return self.current_phase

            def reset(self):
                self.current_phase=0
                self.timer=0