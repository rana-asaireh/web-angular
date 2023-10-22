import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-top-keywords-searched',
	templateUrl: './top-keywords-searched.component.html',
	styleUrls: ['./top-keywords-searched.component.scss'],
})
export class TopKeywordsSearchedComponent implements OnInit {
	TopKeywordsSearchedList = [];
	searchInputValue = '';
	term = '';
	isLoading = false;
	values = [
		{ percentage: 80, name: 'bla' },
		{ percentage: 20, name: 'mz' },
		{ percentage: 80, name: 'gasd' },
		{ percentage: 40, name: 'aaaa' },
		{ percentage: 50, name: 'blaaa' },
		{ percentage: 10, name: 'bbbb' },
	];
	constructor(
		public paginationService: PaginationService,
		private router: Router,
		private route: ActivatedRoute,
		private dashboardV2Service: DashboardV2Service,
	) {}

	ngOnInit(): void {
		if (this.dashboardV2Service?.allData?.search) {
			this.dashboardV2Service.templateApi(apiPaths.dashboard.TotalKeywordSearch);
		}
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.term = queryParams?.term || '';
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadData();
		});
	}

	loadData(): void {
		this.isLoading = true;
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
