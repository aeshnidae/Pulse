// UI
import { Time } from "./clockface/Time";
import { MenuEntry } from "./MenuEntry";
// State
import { useAppStore } from "../state/useAppStore";
// Commands
import { toggleMenuCommand } from "../commands/uiCommands";

export function ClockFace() {
  const isMenuActive = useAppStore((state) => state.isMenuActive);
  const opacity = useAppStore((state) => state.appearance.opacity);
  return (
    <div
      data-tauri-drag-region
      onClick={(event) => {
        if (!isMenuActive) {
          event.stopPropagation();
          toggleMenuCommand();
        }
      }}
      className="
            absolute
            flex
            items-center
            justify-center
            size-11/12
            rounded-full
            bg-black/30
            backdrop-blur-xs
            ring-2
            ring-black/30
            shadow-[0_0_20px_rgba(0,0,0,0.3)]
            cursor-auto
            overflow-hidden"
      style={{ opacity }}
    >
      <Time />
      <MenuEntry />
    </div>
  );
}
