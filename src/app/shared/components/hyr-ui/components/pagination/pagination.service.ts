import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { getPaginationInitials } from '@shared/constants/general';
import { Pagination } from '@shared/models/pagination.model';

@Injectable({
	providedIn: 'root',
})
export class PaginationService {
	selectedPage!: number;
	PAGE = 1;
	PAGE_LIMIT = 10;
	pagination: Pagination = getPaginationInitials();

	constructor(private route: ActivatedRoute, private router: Router) {}

	getSelectedPage(): number {
		return this.selectedPage || 1;
	}

	setPagination(page: number = 1, collectionSize?: number, pageSize?: number): void {
		if (
			page > 1 &&
			(collectionSize ?? this.pagination.collectionSize) - (pageSize ?? this.pagination.pageSize) * (page - 1) ===
				0
		) {
			this.pagination.page = this.pagination.page - 1;
		} else if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize || this.pagination.collectionSize;
			this.pagination.pageSize = pageSize || this.pagination.pageSize;
		}
		// This line is needed when you delete the last item in the page it will show no result found so
		// fetch the previous page

		this.updateURL(this.pagination.page);
	}

	changePage(page: number): void {
		this.selectedPage = page;
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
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

	resetPage(): void {
		this.pagination.page = 1;
	}
}
