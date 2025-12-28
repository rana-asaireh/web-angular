import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-vacancy-analysis',
	templateUrl: './vacancy-analysis.component.html',
	styleUrls: ['./vacancy-analysis.component.scss'],
})
export class VacancyAnalysisComponent implements OnInit {
	VacancyAnalysisList!: any;
	term = '';
	isLoading = true;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	isCountry = false;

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
			this.isCountry = queryParams.vacancy_analysis_type === 'country';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getVacancyAnalysisList(this.paginationService.pagination.page);
		});
	}

	getVacancyAnalysisList(page = 1): void {
		this.dashboardV2Service.getVacancyAnalysisList({ ...this.route.snapshot.queryParams, page }).subscribe(
			response => {
				this.VacancyAnalysisList = response;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					this.VacancyAnalysisList?.totalDocs,
					this.VacancyAnalysisList?.limit,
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
