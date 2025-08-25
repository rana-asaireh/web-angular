import { JobPostGETModel } from './job-post.model';
import { PublicJobsListElasticResponse } from './elastic.model';

export interface JobPost extends JobPostGETModel {
	name?: string;
}

export interface JobPostsResponse extends PublicJobsListElasticResponse {
	docs?: {
		_id: string;
		name: string;
	}[];
}
