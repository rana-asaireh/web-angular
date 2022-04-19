export interface RoutingDoc {
	deleted: boolean;
	_id: string;
	name: string;
	content?: string;
	is_document?: boolean;
	document?: string;
}
export interface RoutingDocs {
	_id: string;
	name: string;
	docs: RoutingDoc[];
	totalDocs: number;
	limit: number;
}
