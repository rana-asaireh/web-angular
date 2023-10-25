import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';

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
	constructor(
		private router: Router,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
		private dashboardV2Service: DashboardV2Service,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.term = queryParams?.term || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getVacancyAnalysisList(this.paginationService.pagination.page);
		});
	}

	getVacancyAnalysisList(page = 1): void {
		this.dashboardV2Service.getVacancyAnalysisList({ page, term: this.term }).subscribe(
			response => {
				console.log(response);
				this.VacancyAnalysisList = response;

				console.log(this.VacancyAnalysisList);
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
		this.router.navigate([], { queryParams: {} });
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}
}
