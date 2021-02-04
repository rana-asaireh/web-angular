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

export interface SalaryRang {
	units: string[];
	range_from: number;
	range_to: number;
}
