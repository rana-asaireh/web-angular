import { sharedApplicant } from './applicant';

export interface SharedApplicationsList {
	docs: sharedApplicant[];
	totalDocs: number;
	limit: number;
	page: number;
	totalPages: number;
	pagingCounter: number;
	hasPrevPage: boolean;
	hasNextPage: boolean;
	prevPage?: any;
	nextPage?: any;
}
