import { useRef, useState } from 'react';
import { CSSTransition } from 'react-transitioning';
import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { useButton } from 'tgui-modern/hooks/useButton';
import { Icon } from '../Icon';
import type { IconProps } from '../Icon/types';
import type { CollapsibleContentProps, CollapsibleProps } from './types';

/**
 * ## Collapsible
 *
 * Displays contents when open, acts as a fluid button when closed.
 *
 * Click to toggle, closed by default.
 */
export function Collapsible(props: CollapsibleProps) {
  const { children, color, title, buttons, startIcon, endIcon, open } = props;

  const [isOpen, setIsOpen] = useState<boolean>(open || false);
  const interactions = useButton({
    onClick: () => setIsOpen(!isOpen),
  });

  const startIconProps = typeof startIcon === 'string' ? { name: startIcon } : startIcon;
  const endIconProps = typeof endIcon === 'string' ? { name: endIcon } : endIcon;

  return (
    <div className={classes('collapsible', isOpen && 'is-open', colorClassName(color))}>
      <div className="collapsible-controls">
        <div className="collapsible-button" {...interactions}>
          {startIcon ? <Icon {...(startIconProps as IconProps)} /> : <CollapsibleIcon />}
          <div className="collapsible-title">{title}</div>
          {endIcon && <Icon {...(endIconProps as IconProps)} />}
        </div>
        {buttons && <div className="collapsible-buttons">{buttons}</div>}
      </div>
      <CollapsibleContent isOpen={isOpen}>{children}</CollapsibleContent>
    </div>
  );
}

function CollapsibleContent(props: CollapsibleContentProps) {
  const { children, isOpen } = props;
  const contentRef = useRef(null);

  return (
    <CSSTransition in={isOpen} duration={200} classNames="collapsible">
      <div ref={contentRef} className="collapsible-content-wrapper">
        <div className="collapsible-content">
          <section className="collapsible-content-container">{children}</section>
        </div>
      </div>
    </CSSTransition>
  );
}

function CollapsibleIcon() {
  const iconClassName = 'collapsible-icon';

  return (
    <div className={iconClassName}>
      <div className={classes(iconClassName, `${iconClassName}-1`)} />
      <div className={classes(iconClassName, `${iconClassName}-2`)} />
      <div className={classes(iconClassName, `${iconClassName}-3`)} />
    </div>
  );
}
