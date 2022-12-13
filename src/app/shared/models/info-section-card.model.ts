import { textColor } from './ui.model';

export interface InfoSectionCard {
	label: string;
	value: number;
	valueColor?: textColor;
	labelColor?: textColor;
	bgColor?: string;
	alignItems?: 'align-items-center' | 'align-items-start';
}
