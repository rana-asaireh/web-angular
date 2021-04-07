import { Applicant } from './applicant';

export interface SharedApplicantsList {
	docs: Applicant[];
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
