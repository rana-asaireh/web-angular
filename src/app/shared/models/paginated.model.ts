export interface PaginatedResponse {
	totalDocs?: number;
	limit?: number;
	totalPages?: number;
	page?: number;
	pagingCounter?: number;
	hasPrevPage?: boolean;
	hasNextPage?: boolean;
	prevPage?: any;
	nextPage?: any;
}

export interface ElasticResponse {
	aggregations: Aggregations[];
	hits: Hits;
}

export interface ValueBucket {
	buckets: { key: string; doc_count: number }[];
}
export interface AggregationBucket {
	doc_count: number;
	key: string;
	value: ValueBucket;
}
export interface Aggregations {
	buckets: AggregationBucket[];
}
export interface Hit {
	_id: string;
	_source: any;
}

export interface Hits {
	hits: Hit[];
	total: HitsTotal;
}

export interface HitsTotal {
	value: number;
}
