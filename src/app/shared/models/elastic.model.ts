export interface ElasticResponse {
	aggregations: Aggregations[];
	all_aggregations?: Aggregations[];
	hits: Hits;
}

export interface ValueBucket {
	buckets: { key: string; doc_count: number; deleted?: string }[];
}
export interface AggregationBucket {
	doc_count: number;
	key: string;
	value: ValueBucket;
}
export interface Aggregations {
	value?: Aggregations;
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
