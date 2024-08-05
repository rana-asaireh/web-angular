import { textColor } from './ui.model';

export interface InfoSectionCard {
	label: string;
	value: number;
	valueColor?: textColor;
	labelColor?: textColor;
	bgColor?: string;
	isActive?: boolean;
	isFade?: boolean;
	isCenter?: boolean;
}
