export interface DonutChartData {
	label: string;
	value: number;
	color: string;
}
export interface ChartSegmentItem {
	startAngle: number;
	endAngle: number;
	color: string;
}
export interface ChartDataset {
	data: number[];
	label?: string;
	borderColor?: string | string[];
	backgroundColor?: string | string[];
	hoverBorderColor?: string | string[];
	hoverBackgroundColor?: string | string[];
	fill?: boolean;
}

export interface ChartData {
	labels: string[];
	datasets: ChartDataset[];
}
