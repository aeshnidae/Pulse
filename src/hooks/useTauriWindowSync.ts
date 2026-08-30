import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

import { useAppStore } from "../state/useAppStore";
import { windowService } from "../services/windowService";
import { WIDGET_BASE_SIZE } from "../models/appearance";

// This hook is the SINGLE place that reacts to appearance scale changes
// by resizing the physical Tauri window. The scale command only writes
// state; every real-world side effect lives here.
export function useTauriWindowSync() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const scale = useAppStore((state) => state.appearance.scale);
  const windowX = useAppStore((state) => state.windowX);
  const windowY = useAppStore((state) => state.windowY);

  // 1. Sync window size when scale changes
  useEffect(() => {
    if (hasHydrated) {
      windowService.resize(WIDGET_BASE_SIZE * scale, WIDGET_BASE_SIZE * scale);
    }
  }, [hasHydrated, scale]);

  // 2. Restore initial position on boot
  useEffect(() => {
    if (hasHydrated && windowX != null && windowY != null) {
      windowService.setPosition(windowX, windowY);
    }
  }, [hasHydrated]);

  // 3. Save position when user stops dragging
  useEffect(() => {
    if (!hasHydrated) return;

    const appWindow = getCurrentWindow();
    let moveTimer: ReturnType<typeof setTimeout>;

    const unlistenMoved = appWindow.onMoved(async () => {
      clearTimeout(moveTimer);
      moveTimer = setTimeout(async () => {
        const { x, y } = await appWindow.outerPosition();
        useAppStore.setState({ windowX: x, windowY: y });
      }, 150);
    });

    const unlistenClose = appWindow.onCloseRequested(async () => {
      clearTimeout(moveTimer);
      const { x, y } = await appWindow.outerPosition();
      useAppStore.setState({ windowX: x, windowY: y });
    });

    return () => {
      clearTimeout(moveTimer);
      unlistenMoved.then((fn) => fn());
      unlistenClose.then((fn) => fn());
    };
  }, [hasHydrated]);
}
