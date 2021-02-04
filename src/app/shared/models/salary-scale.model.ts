export interface SalaryScaleUnit {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	__v: number;
}
export interface SalaryScaleLevel {
	deleted: boolean;
	_id: string;
	name: string;
	order: number;
	__v: number;
	units: SalaryScaleUnit[];
}
