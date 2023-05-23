import { Component, OnInit } from '@angular/core';
import { MultiEmployerService } from '../service/multi-employer.service';
import { EmployerList } from '@shared/models/employer.model';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { employerCompanySchema } from '@v2/search/schemas/employer-company-schema';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-multi-employer-company',
	templateUrl: './multi-employer-company.component.html',
	styleUrls: ['./multi-employer-company.component.scss'],
})
export class MultiEmployerCompanyComponent implements OnInit {
	employerList: EmployerList | undefined;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	employerCompanySchema = employerCompanySchema;
	websiteSettings!: WebsiteSettings;
	isLoading = false;
	currentUserLanguage = '';

	constructor(
		private multiEmployerService: MultiEmployerService,
		private websiteSettingsService: WebsiteSettingsService,
		private filtersV2Service: FiltersV2Service,
		public paginationService: PaginationService,
		private activatedRoute: ActivatedRoute,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getEmployersList();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getEmployersList();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(data => (this.websiteSettings = data));
	}

	getEmployersList(): void {
		this.isLoading = true;
		console.log(this.activatedRoute?.snapshot?.queryParams.activity_status === 'active');
		this.multiEmployerService
			.getEmployersList({
				page: this.paginationService.pagination.page,
				...this.activatedRoute?.snapshot?.queryParams,
				...(this.activatedRoute?.snapshot?.queryParams.activity_status && {
					activity_status: this.activatedRoute?.snapshot?.queryParams.activity_status === 'active',
				}),
			})
			.subscribe(data => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.employerList = {
					...this.filtersV2Service.formatElasticHits(data.hits),
					num_of_active_companies: data.num_of_all_companies,
					num_of_all_companies: data.num_of_all_companies,
					num_of_inactive_companies: data.num_of_inactive_companies,
				};
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data.totalDocs,
					this.paginationService.pagination.pageSize,
				);
				this.isLoading = false;
			});
	}

	takeAction({ employerId, action }: { employerId: string; action: string }): void {
		this.isLoading = true;
		this.multiEmployerService.employerAction({ employerId, action }).subscribe(
			() => {
				this.getEmployersList();
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getEmployersList();
		}
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
		scrollTo();
	}
}
