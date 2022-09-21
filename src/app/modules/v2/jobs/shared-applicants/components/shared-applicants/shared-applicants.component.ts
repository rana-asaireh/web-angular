import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicants } from '@shared/models/applicant';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { getPaginationInitials } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { sharedApplicantsSchema } from '../../../schemas/shared-applicants-schema';
import { DynamicFiltersV2Service } from 'src/app/modules/v2/search/services/dynamic-filters-v2.service';

@Component({
	selector: 'hyr-shared-applicants',
	templateUrl: './shared-applicants.component.html',
	styleUrls: ['./shared-applicants.component.scss'],
})
export class SharedApplicantsComponent implements OnInit {
	applicantsList!: Applicants;
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	defaultCurrency = '';
	filters: Filters | null = null;
	searchQuery: { page?: number; shared_with_officers?: boolean } = {};
	leftSideFilterFormValue: any = {};
	filterSchema: FilterValueSchema[] = [];
	urlParams: any = {};
	actions = ['show_profile', 'show_job_details'];
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	sharedApplicantsSchema = sharedApplicantsSchema;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.activatedRoute.queryParams.subscribe(p => {
			this.activatedRoute.snapshot.queryParams = p;
			this.getApplicantsList();
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	getApplicantsList(page: number = 1, params: { lang: string } = { lang: LANGUAGE.EN }): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}

		if (this.activatedRoute?.snapshot?.queryParams?.term) {
			page = 1;
		}

		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			this.searchData = JSON.parse(JSON.stringify(data));
			this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);
			this.applicantsList = response.responseData;
			this.setPagination(this.applicantsList.page, data?.hits?.total?.value, this.applicantsList.limit);
		});
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getApplicantsList(page, this.urlParams);
	}

	reset(event: FormGroup) {
		event.reset();
		this.dynamicFilterService.setLatestActiveFilter('');
		const resetUrlParams = {};
		Object.keys(this.activatedRoute.snapshot.queryParams).map(param => {
			resetUrlParams[param] = null;
		});
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: resetUrlParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}
}
