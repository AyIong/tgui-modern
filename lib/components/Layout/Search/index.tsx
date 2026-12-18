import { useDebounce } from '@uidotdev/usehooks';
import { useEffect, useState } from 'react';
import { CSSTransition } from 'react-transitioning';
import { classes } from 'tgui-modern/common/react';
import { Button } from '../../Button';
import { Input } from '../../Input';
import { Stack } from '../../Stack';
import { ALL_RESULTS, findRanges, SELECTED_RESULT, searchDebounceDelay } from './helpers';

export function LayoutSearch(props) {
	const { open, onClose } = props;

	const [query, setQuery] = useState('');
	const throttledQuery = useDebounce(query, searchDebounceDelay);

	const [ranges, setRanges] = useState<Range[]>([]);
	const [index, setIndex] = useState(0);

	useEffect(() => {
		if (!open || !throttledQuery) {
			setRanges([]);
			return;
		}

		setRanges(findRanges(throttledQuery));
		setIndex(0);
	}, [open, throttledQuery]);

	useEffect(() => {
		CSS.highlights.set(ALL_RESULTS, new Highlight(...ranges));

		const current = ranges[index];
		if (current) {
			const h = new Highlight(current);
			h.priority = 1;
			CSS.highlights.set(SELECTED_RESULT, h);
			current.startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		} else {
			CSS.highlights.delete(SELECTED_RESULT);
		}

		return () => {
			CSS.highlights.delete(ALL_RESULTS);
			CSS.highlights.delete(SELECTED_RESULT);
		};
	}, [ranges, index]);

	const count = ranges.length;
	function selectNext() {
		if (count) {
			setIndex((i) => (i + 1) % count);
		}
	}

	function selectPrev() {
		if (count) {
			setIndex((i) => (i - 1 + count) % count);
		}
	}

	return (
		<CSSTransition in={open} duration={200} classNames="layout-search">
			<Stack className="layout-search" width={20}>
				<Stack g={0} className="layout-search-input">
					<Input
						autoFocus
						fluid
						placeholder="Search..."
						className={classes(count && 'count-visible')}
						onChange={(value) => setQuery(value)}
					/>
					{!!count && (
						<div className="layout-search--count">
							{index + 1}/{count}
						</div>
					)}
				</Stack>
				<Button variant="outlined" startIcon="angle-left" onClick={() => selectPrev()} />
				<Button variant="outlined" startIcon="angle-right" onClick={() => selectNext()} />
				<Button
					variant="outlined"
					startIcon="times"
					onClick={() => {
						setQuery('');
						onClose();
					}}
				/>
			</Stack>
		</CSSTransition>
	);
}
