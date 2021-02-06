export interface ScaleLevel {
	_id: string;
	name: string;
	order: number;
}

export interface ScaleUnit {
	level?: string;
	parent?: string;
	name?: string;
	levels?: ScaleUnit[];
}
