import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-recruitment-conversions',
	templateUrl: './recruitment-conversions.component.html',
	styleUrls: ['./recruitment-conversions.component.scss'],
})
export class RecruitmentConversionsComponent implements OnInit {
	constructor(
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private dashboardV2Service: DashboardV2Service,
		private filtersV2Service: FiltersV2Service,
	) {}
	recruitmentConversionsList!: any;
	isLoading = true;
	term = '';

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.term = queryParams?.term || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getRecruitmentConversionsList(this.paginationService.pagination.page);
		});
	}

	getRecruitmentConversionsList(page = 1): void {
		this.dashboardV2Service
			.getRecruitmentConversionsList({ page, ignore_min_max: true, ...this.route.snapshot.queryParams })
			.subscribe(
				response => {
					this.recruitmentConversionsList = response.records;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						response.records.totalDocs,
						response.records.limit,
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
		this.filtersV2Service.deleteQueryParameterFromCurrentRoute({ filterNames: ['term'] });
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
}
