import { useAppStore } from "../../state/useAppStore";
import { motion, AnimatePresence } from "framer-motion";

import { Beeper } from "./elements/Beeper";
import { QuickTask } from "./elements/QuickTask";
import { Customization } from "./elements/Customization";

// Screens are stored as COMPONENT REFERENCES, not rendered JSX:
// the elements are only created when actually shown, and switching
// screens stays cheap. Adding a new menu screen = one entry here.
const menuScreens = [
    Beeper,
    QuickTask,
    Customization,
];

const slideVariants = {
    enter: (direction: number) => ({
        x: direction > 0 ? "100%" : "-100%",
        opacity: 0,
    }),
    center: {
        x: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        x: direction < 0 ? "100%" : "-100%",
        opacity: 0,
    })
}


export function MenuElements() {
    const currentIndex = useAppStore((state) => state.currentMenuIndex);
    const slideDirection = useAppStore((state) => state.slideDirection);

    return (
        <div className="relative overflow-hidden w-32 h-24">
            <AnimatePresence initial={false} custom={slideDirection}>
                <motion.div
                key={currentIndex}
                custom={slideDirection}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{type: "tween", duration: 0.3}}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-auto "
                >
                    {(() => {
                        const Screen = menuScreens[currentIndex];
                        return <Screen />;
                    })()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
    
};