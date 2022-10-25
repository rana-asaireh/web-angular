import { textColor } from './text-color.model';

export interface InfoSectionCard {
	label: string;
	value: number;
	valueColor?: textColor;
	labelColor?: textColor;
	bgColor?: string;
}
