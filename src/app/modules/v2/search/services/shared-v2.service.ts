import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { getPaginationInitials } from '@shared/constants/general';
import { Pagination } from '@shared/models/pagination.model';
import { DynamicFiltersV2Service } from './dynamic-filters-v2.service';

@Injectable({
	providedIn: 'root',
})
export class SharedV2Service {
	pagination: Pagination = getPaginationInitials();

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private dynamicFiltersService: DynamicFiltersV2Service,
	) {}

	searchSubmit(event: FormGroup): void {
		this.pagination.page = 1;
		if (event.value && event.value?.term) {
			this.router.navigate([], {
				relativeTo: this.route,
				queryParams: event.value,
				queryParamsHandling: 'merge',
				skipLocationChange: false,
				replaceUrl: true,
			});
		}
	}

	reset(event: FormGroup): void {
		event.reset();
		this.dynamicFiltersService.latestActiveFilter = '';
		const resetUrlParams = {};
		Object.keys(this.route.snapshot.queryParams).map(param => {
			resetUrlParams[param] = null;
		});
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: resetUrlParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}

	setSearchInputValue(): string {
		return this.route.snapshot.queryParams?.term ? this.route.snapshot.queryParams?.term : '';
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: number): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
	}

	handleInputSearchAtPageMoreThanOne(isPageResetToOne: boolean): number {
		return !isPageResetToOne && this.pagination.page > 1 && this.route?.snapshot?.queryParams?.term
			? 1
			: this.pagination.page;
	}
}
