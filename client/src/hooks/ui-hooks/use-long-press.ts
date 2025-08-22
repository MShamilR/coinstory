import { useCallback, useRef, useState } from 'react';

interface UseLongPressOptions {
  onLongPress: () => void;
  onDoubleClick?: () => void;
  threshold?: number; // ms for long press
  doubleClickThreshold?: number; // ms for double click
}

export const useLongPress = ({
  onLongPress,
  onDoubleClick,
  threshold = 500,
  doubleClickThreshold = 300,
}: UseLongPressOptions) => {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const timeout = useRef<NodeJS.Timeout | null>(null);
  const target = useRef<EventTarget | null>(null);
  const lastClickTime = useRef<number>(0);

  const start = useCallback(
    (event: React.MouseEvent | React.TouchEvent) => {
      const currentTime = Date.now();
      const timeSinceLastClick = currentTime - lastClickTime.current;

      // Handle double click
      if (onDoubleClick && timeSinceLastClick < doubleClickThreshold) {
        onDoubleClick();
        lastClickTime.current = 0; // Reset to prevent triple click
        return;
      }

      lastClickTime.current = currentTime;

      // Handle long press
      setLongPressTriggered(false);
      setIsPressed(true);
      timeout.current = setTimeout(() => {
        onLongPress();
        setLongPressTriggered(true);
        setIsPressed(false);
      }, threshold);

      target.current = event.target;
    },
    [onLongPress, onDoubleClick, threshold, doubleClickThreshold]
  );

  const clear = useCallback(
    (event: React.MouseEvent | React.TouchEvent, shouldTriggerClick = true) => {
      if (timeout.current) clearTimeout(timeout.current);
      setIsPressed(false);
      
      // Only trigger single click if it wasn't a long press and target matches
      if (shouldTriggerClick && !longPressTriggered && target.current === event.target) {
        // This would be handled by the regular click handler
      }
      
      setLongPressTriggered(false);
    },
    [longPressTriggered]
  );

  return {
    onMouseDown: (e: React.MouseEvent) => start(e),
    onTouchStart: (e: React.TouchEvent) => start(e),
    onMouseUp: (e: React.MouseEvent) => clear(e),
    onMouseLeave: (e: React.MouseEvent) => clear(e, false),
    onTouchEnd: (e: React.TouchEvent) => clear(e),
    isPressed,
  };
};