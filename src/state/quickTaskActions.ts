import { useAppStore } from "../state/useAppStore";
import { triggerAlarm } from "../services/notifyUser";
import { completeQuickTask } from "../commands/uiCommands";

// The quick-task tick processor — the SINGLE place a task can complete.
// (Starting/cancelling a task goes through commands; the tick only reacts.)
//
// Design rules (all deliberate):
//  1. A 0:00 duration is an INSTANT ALARM PREVIEW: end == start, so the
//     very next tick fires the notification. Pressing Play with 0:00 is
//     the fastest way to see what the alarm looks/sounds like — the
//     quick-task equivalent of the beeper's switch-on preview beep.
//  2. Completion clears every task field via the completeQuickTask
//     command, so no stale start/end/name lingers in the store.
//  3. The alarm fires exactly ONCE per completion: afterwards
//     isQuickTaskActive is false, so the guard returns on later ticks.
export const processQuickTaskTick = (now: Date) => {
  const currentState = useAppStore.getState();

  if (!currentState.isQuickTaskActive) {
    return;
  }

  if (currentState.quickTaskEnd != null && now >= currentState.quickTaskEnd) {
    // Snapshot the name BEFORE completing, so the notification still
    // says which task finished.
    const finishedTaskName = currentState.quickTaskName;

    triggerAlarm(finishedTaskName);
    completeQuickTask();
  }
};