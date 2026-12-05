import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { type RefObject, useRef } from 'react';
import { classes } from 'tgui-modern/common/react';
import { useAutofocus } from 'tgui-modern/hooks/useAutofocus';
import { useInput } from 'tgui-modern/hooks/useInput';
import type { TextAreaProps } from './types';

/**
 * ## Textarea
 *
 * An input for larger amounts of text. Use this when you want inputs larger
 * than one row.
 */
export function TextArea(props: TextAreaProps) {
  const {
    autoFocus,
    autoSelect,
    className,
    disabled,
    dontUseTabForIndent,
    expensive,
    fluid,
    maxLength,
    monospace,
    onBlur,
    onChange,
    onEnter,
    onEscape,
    onKeyDown,
    placeholder,
    ref,
    selfClear,
    spellcheck = false,
    userMarkup,
    value,
    ...rest
  } = props;

  const ourRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = (ref || ourRef) as RefObject<HTMLTextAreaElement>;

  useAutofocus(textareaRef, { autoFocus, autoSelect });
  const { innerValue, ...interactions } = useInput<HTMLTextAreaElement, string>(textareaRef, {
    userMarkup,
    dontUseTabForIndent,
    disabled,
    expensive,
    selfClear,
    value,
    onBlur,
    onChange,
    onKeyDown,
    onEnter,
    onEscape,
  });

  const boxProps = computeBoxProps(rest);
  const classNames = classes(
    'input',
    'input-textarea',
    fluid && 'fluid',
    monospace && 'monospace',
    disabled && 'disabled',
    computeBoxClassName<HTMLTextAreaElement>(rest),
    className,
  );

  return (
    <textarea
      {...boxProps}
      autoComplete="off"
      className={classNames}
      maxLength={maxLength}
      placeholder={placeholder}
      ref={textareaRef}
      spellCheck={spellcheck}
      value={innerValue}
      {...interactions}
    />
  );
}
