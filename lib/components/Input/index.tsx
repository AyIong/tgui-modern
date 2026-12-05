import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { type RefObject, useRef } from 'react';
import { classes } from 'tgui-modern/common/react';
import { useAutofocus } from 'tgui-modern/hooks/useAutofocus';
import { useInput } from 'tgui-modern/hooks/useInput';
import type { TextInputProps } from './types';

/**
 * ## Input
 *
 * A basic text input which allow users to enter text into a UI.
 */
export function Input(props: TextInputProps) {
  const {
    autoFocus,
    autoSelect,
    className,
    disabled,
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
    alwaysUpdate,
    spellcheck = false,
    value,
    ...rest
  } = props;

  const ourRef = useRef<HTMLInputElement>(null);
  const inputRef = (ref || ourRef) as RefObject<HTMLInputElement>;

  useAutofocus(inputRef, { autoFocus, autoSelect });
  const { innerValue, ...interactions } = useInput<HTMLInputElement, string>(inputRef, {
    dontUseTabForIndent: true,
    alwaysUpdate,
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
    disabled && 'disabled',
    fluid && 'fluid',
    monospace && 'monospace',
    computeBoxClassName<HTMLInputElement>(rest),
    className,
  );

  return (
    <input
      {...boxProps}
      ref={inputRef}
      className={classNames}
      type="text"
      autoComplete="off"
      value={innerValue}
      placeholder={placeholder}
      disabled={disabled}
      maxLength={maxLength}
      spellCheck={spellcheck}
      {...interactions}
    />
  );
}
