import { useAppStore } from "../state/useAppStore";
import { triggerAlarm } from "../services/notifyUser";

export const processQuickTaskTick = (now: Date) => {
  const currentState = useAppStore.getState();

  if (!currentState.isQuickTaskActive) {
    return;
  }
  
  if (currentState.quickTaskEnd != null && now >= currentState.quickTaskEnd) {
    console.log("Quick task has finished");

    useAppStore.setState({
      isQuickTaskActive: false,
    });

    triggerAlarm(currentState.quickTaskName).catch((err) => {
      console.error("Failed to trigger notification:", err);
    });
  }
};