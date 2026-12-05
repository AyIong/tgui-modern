import { type ReactElement, useEffect, useRef } from 'react';

type Props = {
  /** The excluded element that CAN be clicked */
  children: ReactElement<HTMLElement>;
  /** Callback that fires whenever the user clicks something else */
  onOutsideClick: () => void;
};

/**
 * ## TrackOutsideClicks
 *
 * Allows you to track when the user clicks outside of a specific element.
 *
 * Example:
 *
 * ```tsx
 * import { TrackOutsideClicks } from 'tgui-modern/components';
 *
 * function MyComponent() {
 *  const [isOpen, setIsOpen] = useState(false);
 *
 *  return (
 *    <TrackOutsideClicks onOutsideClick={() => setIsOpen(false)}>
 *     <div>
 *       Hello world!
 *    </div>
 *   </TrackOutsideClicks>
 *  );
 * }
 * ```
 */
export function TrackOutsideClicks(props: Props) {
  const { children, onOutsideClick } = props;
  const ref = useRef<HTMLDivElement>(null);

  function handleOutsideClick(event: MouseEvent): void {
    if (!(event.target instanceof Node)) {
      return;
    }

    if (ref.current && !ref.current.contains(event.target)) {
      onOutsideClick();
    }
  }

  useEffect(() => {
    document.addEventListener('click', handleOutsideClick);

    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [onOutsideClick]);

  return (
    <div ref={ref} style={{ userSelect: 'none' }}>
      {children}
    </div>
  );
}
