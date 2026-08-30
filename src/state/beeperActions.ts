import { useAppStore } from "../state/useAppStore";
import { triggerBeep } from "../services/notifyUser";
import { scheduleNextBeep } from "../commands/uiCommands";
import { isValidBeeperInterval } from "../utils/timeLogic";

// The beeper tick processor — the SINGLE place a beep can originate.
//
// Design rules (all deliberate):
//  1. Only the tick fires beeps; commands only prepare state.
//  2. Toggling the beeper ON sets beeperNextBeep = "now", so the very
//     next tick fires a one-shot confirmation beep — the user instantly
//     hears what the beep sounds like (the sound preview), even when the
//     interval is 0:00.
//  3. An interval of 0:00 is NOT a repeating schedule (it would beep
//     every second). scheduleNextBeep refuses it and clears the schedule.
//  4. Re-scheduling is always from "now", never "nextBeep + interval":
//     if the app stalls or sleeps past a beep time, exactly ONE beep
//     fires on recovery — missed beeps never pile up.
//  5. STARTUP BEEP (documented feature): beeperNextBeep is persisted.
//     If the beeper was ON and a scheduled time passed while the app was
//     closed, the first tick after launch fires that beep immediately —
//     the user launches Pulse, hears the beep, and knows the beeper is
//     already running.
export const processBeeperTick = (now: Date) => {
  const currentState = useAppStore.getState();

  if (!currentState.isBeeperActive) {
    return;
  }

  // No schedule yet: (re)start it from now. With a 0:00 interval there
  // is nothing to schedule — stay silent (guard mirrors the command's
  // rule, so no pointless work runs every tick).
  if (!currentState.beeperNextBeep) {
    if (isValidBeeperInterval(
      currentState.beeperIntervalHours,
      currentState.beeperIntervalMinutes,
    )) {
      scheduleNextBeep(now);
    }
    return;
  }

  // A beep is due (covers the toggle-on confirmation, the normal
  // interval, and the persisted startup beep).
  if (now.getTime() >= currentState.beeperNextBeep.getTime()) {
    triggerBeep();
    scheduleNextBeep(now);
  }
};