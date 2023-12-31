import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-top-keywords-searched',
	templateUrl: './top-keywords-searched.component.html',
	styleUrls: ['./top-keywords-searched.component.scss'],
})
export class TopKeywordsSearchedComponent implements OnInit {
	TopKeywordsSearchedList!: any;
	term = '';
	isLoading = true;
	values: { name: string; percentage: number }[] = [];
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private dashboardV2Service: DashboardV2Service,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.term = queryParams?.term || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getTopKeywordsSearchedList(this.paginationService.pagination.page);
		});
	}

	getTopKeywordsSearchedList(page = 1): void {
		this.dashboardV2Service
			.getTopKeywordsSearchedList({ page, limit: '12', ...this.route.snapshot.queryParams })
			.subscribe(
				response => {
					this.TopKeywordsSearchedList = response?.search?.common_keywords;
					this.values = response?.search?.common_keywords?.docs?.map((item: any) => {
						return { name: item._id, percentage: (item.count / response.search.total_searches).toFixed(2) };
					});
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						this.TopKeywordsSearchedList?.totalDocs,
						this.TopKeywordsSearchedList?.limit,
					);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filtersV2Service.deleteQueryParameterFromCurrentRoute({ filterName: 'term' });
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
}
