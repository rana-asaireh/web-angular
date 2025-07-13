export interface ElasticResponse {
	aggregations: Aggregations[];
	all_aggregations?: Aggregations[];
	hits: Hits;
}

export interface ValueBucket {
	buckets: { key: string; doc_count: number; deleted?: any }[];
}
export interface AggregationBucket {
	doc_count: number;
	key: string;
	value: ValueBucket;
}
export interface Aggregations {
	value?: Aggregations;
	filter_out?: Aggregations;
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
export interface PublicJobsListElasticResponse extends ElasticResponse {
	multi_employer_module_total_number_of_jobs?: number;
	multi_employer_module_total_number_of_published_jobs?: number;
	multi_employer_module_total_number_of_pending_jobs?: number;
	total_job_applications?: number;
	total_expired_count?: number;
}
