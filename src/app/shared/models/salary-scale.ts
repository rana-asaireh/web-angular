export interface ScaleLevel {
	_id: string;
	name: string;
	order: number;
}

export interface ScaleUnit {
	_id: string;
	level?: ScaleLevel;
	parent?: string;
	name: string;
	levels?: ScaleUnit[];
}
