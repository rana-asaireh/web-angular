import { textColor } from './ui.model';

export interface InfoSectionCard {
	label: string;
	value: number;
	valueColor?: textColor;
	labelColor?: textColor;
	bgColor?: string;
	action?: {
		label: string;
		classes: string;
		onClick: () => void;
	};
	isActive?: boolean;
	isFade?: boolean;
	isCenter?: boolean;
}
