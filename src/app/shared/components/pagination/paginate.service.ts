import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { getPaginationInitials } from '@shared/constants/general';
import { Pagination } from '@shared/models/pagination.model';

@Injectable({
	providedIn: 'root',
})
export class PaginateService {
	selectedPage!: number;
	PAGE = 1;
	PAGE_LIMIT = 10;
	pagination: Pagination = getPaginationInitials();

	constructor(private route: ActivatedRoute, private router: Router) {}

	getSelectedPage(): number {
		return this.selectedPage || 1;
	}

	setPagination(page: number = 1, collectionSize?: number, pageSize?: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize || this.pagination.collectionSize;
			this.pagination.pageSize = pageSize || this.pagination.pageSize;
		}
	}

	changePage(page: number): void {
		this.selectedPage = page;
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
	}

	submitSearchBar(searchQuery: { [key: string]: string }): void {
		this.pagination.page = 1;
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				...searchQuery,
				...(this.route.snapshot.queryParamMap.get('page') && {
					page: this.pagination.page,
				}),
			},
		});
	}

	addSearchBarValuesToUrl(searchQuery: { key: string; value?: string }[]): void {
		const queryArray = {};
		searchQuery.forEach(query => {
			queryArray[query.key] = query.value;
		});
		this.submitSearchBar(queryArray);
	}

	updateURL(page?: number): void {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				...this.route.snapshot.queryParams,
				page: page ? page : this.pagination.page,
			},
		});
	}
}
