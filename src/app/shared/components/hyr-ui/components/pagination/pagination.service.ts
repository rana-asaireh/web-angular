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
	replaceUrl = false;

	constructor(private route: ActivatedRoute, private router: Router) {}

	getSelectedPage(): number {
		return this.selectedPage || 1;
	}

	setPagination(page: number = 1, collectionSize?: number, pageSize?: number): void {
		// we are setting this flag initially to false, as we don't use the navigation and the flag will remain true.
		// and also to avoid changing URL, so when we click back from the browser, the replace url will be set.
		this.replaceUrl = false;
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize ?? this.pagination.collectionSize;
			this.pagination.pageSize = pageSize ?? this.pagination.pageSize;
			// in case if the selected page is bigger than total pages (change the page from url) , we need to replace the url
			if (this.pagination.page > Math.ceil(this.pagination.collectionSize / this.pagination.pageSize)) {
				this.replaceUrl = true;
			}
		}
	}

	changePage(page: number): void {
		this.selectedPage = page;
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.updateURL(page);
	}

	updateURL(page?: number): void {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: {
				...this.route.snapshot.queryParams,
				page: page ? page : this.pagination.page,
			},
			replaceUrl: this.replaceUrl,
		});
		console.log(page, this.replaceUrl);
		this.replaceUrl = false;
	}

	resetPage(): void {
		this.pagination.page = 1;
	}
}
