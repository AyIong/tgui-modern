import { Toast as BaseToast } from '@base-ui/react/toast';
import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import type { ToastData, ToastProps } from './types';

// How long toast will be visible in seconds
const defaultDuration = 5;
// Maximum visible toasts
const toastsLimit = 3;
// Create global toast manager, so its possible to make toast creation with function.
export const toastManager = BaseToast.createToastManager<ToastData>();

export function Toaster() {
	return (
		<BaseToast.Provider toastManager={toastManager} timeout={defaultDuration} limit={toastsLimit}>
			<BaseToast.Viewport className={classes('toaster')}>
				<ToastList />
			</BaseToast.Viewport>
		</BaseToast.Provider>
	);
}

function ToastList() {
	const { toasts } = BaseToast.useToastManager<ToastData>();

	return toasts.map((toast, index) => {
		const { id, title, description, timeout, data } = toast;
		const { className, icon, color, buttons } = data || {};

		return (
			<BaseToast.Root
				key={id}
				toast={toast}
				swipeDirection={[]}
				className={classes('toast', timeout !== 0 && 'has-timer', colorClassName(color), className)}
				style={{ '--toast-timeout': `${timeout}ms` }}
			>
				<div className={classes('toast-inner', index === 0 && 'first')}>
					{icon && (
						<div className="toast-icon">
							<Icon color={icon.color || color || 'primary'} {...icon} />
						</div>
					)}
					<BaseToast.Content className="toast-content">
						<div className="toast-content--title">{title}</div>
						{description && <div className="toast-content--description">{description}</div>}
					</BaseToast.Content>
					<BaseToast.Close
						nativeButton={false}
						className="toast-close"
						render={<Button color={color || 'primary'} variant="transparent" startIcon="times" />}
					/>
				</div>
				{buttons && <div className="toast-buttons">{buttons}</div>}
				<div className="toast-timer" />
			</BaseToast.Root>
		);
	});
}

export function toast(props: ToastProps) {
	const { className, title, content, buttons, icon, color, duration } = props;

	return toastManager.add({
		title,
		description: content,
		timeout: (duration ?? defaultDuration) * 1000,
		data: { className, buttons, icon, color },
	});
}
