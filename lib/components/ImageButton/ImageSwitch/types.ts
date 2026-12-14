import type { DmIconProps } from 'tgui-modern/components/DmIcon/types';
import type { IconNamesUnion } from 'tgui-modern/components/Icon/types';

export type ImageButtonImagesProps = Partial<{
	/**
	 * Asset cache. Generated asset class name, with sizing on end: `assetname32x32`
	 * Example: `asset=['assetname32x32', thing.key]`
	 */
	asset: string[];
	/** Classic way to put images. Example: `base64={thing.image}` */
	base64: string;
	/** <DmIcon> component props */
	dmIcon: DmIconProps;
	/** Prop `src` of Image component. Example: `imageSrc={resolveAsset(thing.image)}` */
	imageSrc: string;
	/** Replaces default "question" icon when image missing. */
	fallbackIcon: IconNamesUnion;
}>;

export type FallbackProps = {
	icon: IconNamesUnion;
} & Partial<{
	animate: true;
}>;
