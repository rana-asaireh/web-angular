import { Component, OnInit, ViewChild } from '@angular/core';
import { MultiEmployerService } from '../service/multi-employer.service';
import { EmployerList } from '@shared/models/employer.model';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { employerCompanySchema } from '@v2/search/schemas/employer-company-schema';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
import { JOB_POST_GENERAL } from '@shared/constants/general';

@Component({
	selector: 'hyr-multi-employer-company',
	templateUrl: './multi-employer-company.component.html',
	styleUrls: ['./multi-employer-company.component.scss'],
})
export class MultiEmployerCompanyComponent implements OnInit {
	@ViewChild('multiEmployerCompanyFilterBuilder') multiEmployerCompanyFilterBuilder!: SearchSchemaBuilderComponent;
	employerList: EmployerList | undefined;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	employerCompanySchema = [...employerCompanySchema];
	websiteSettings!: WebsiteSettings;
	isLoading = false;
	currentUserLanguage = '';
	numOfActiveCompanies = 0;
	numOfAllCompanies = 0;
	numOfInactiveCompanies = 0;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	searchInputValue = '';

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
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.getEmployersList();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(data => (this.websiteSettings = data));
	}

	getEmployersList(): void {
		this.isLoading = true;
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
				this.filtersV2Service.allAggregations = data?.aggregations;
				this.employerList = this.filtersV2Service.formatElasticHits(data.hits);
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				this.numOfAllCompanies = data.hits.total.value;

				const activatedBuckets = data?.aggregations?.activated?.buckets;
				this.numOfActiveCompanies =
					activatedBuckets?.find((bucket: AggregationBucket) => bucket.key.toString() === '1')?.doc_count ||
					0;

				this.numOfInactiveCompanies =
					activatedBuckets?.find((bucket: AggregationBucket) => bucket.key.toString() === '0')?.doc_count ||
					0;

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
		this.multiEmployerCompanyFilterBuilder.reset();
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
