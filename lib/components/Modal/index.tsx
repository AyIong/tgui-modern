import { FloatingPortal } from '@floating-ui/react';
import { useEffect } from 'react';
import { CSSTransition } from 'react-transitioning';
import { uiRootId } from 'tgui-modern/common/constants';
import { isEnter, isEscape } from 'tgui-modern/common/keys';
import { Box } from '../Box';
import { Button } from '../Button';
import { Dimmer } from '../Dimmer';
import type { ModalProps } from './types';

/**
 * ## Modal
 *
 * A themed modal for user interaction or info.
 * Can be placed whenever you want, it always be
 * teleported to layout-root, over all content.
 *
 * Uses a
 * [Dimmer](https://tgstation.github.io/tgui-modern/?path=/docs/components-dimmer--docs)
 * under the hood, and dynamically adjusts its own size to fit the content
 * you're trying to display.
 *
 * To be opened, need prop `isOpen` true to be passed,
 * you can do that with useState inside your UI, or just specify it manually,
 * in that case modal will be open always, and cannot be closed if onClose,
 * function not passed.
 */
export function Modal(props: ModalProps) {
  const { children, title, isOpen, width, height, onEnter, onClose } = props;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (isEnter(event.key)) {
        onEnter?.(event);
      }

      if (isEscape(event.key)) {
        onClose?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onEnter]);

  return (
    <FloatingPortal id={uiRootId}>
      <CSSTransition appear classNames="modal" in={isOpen} duration={200}>
        <Dimmer className="modal-wrapper" onClick={onClose}>
          <Box
            className="modal"
            width={width}
            height={height}
            // We don't want to close it, when user interacting with content
            onClick={(event) => event.stopPropagation()}
          >
            {title && (
              <div className="modal-header">
                <div className="modal-header--title">{title}</div>
                {onClose && (
                  <Button
                    className="modal-header--button"
                    variant="transparent"
                    startIcon="times"
                    tooltip={{ content: 'Close', position: 'top' }}
                    onClick={onClose}
                  />
                )}
              </div>
            )}
            <div className="modal-content">{children}</div>
          </Box>
        </Dimmer>
      </CSSTransition>
    </FloatingPortal>
  );
}
