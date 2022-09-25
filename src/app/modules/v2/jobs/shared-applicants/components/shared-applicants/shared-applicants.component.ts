import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicants } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { sharedApplicantsSchema } from '@v2/search/schemas/shared-applicants-schema';
import { SharedV2Service } from '@v2/search/services/shared-v2.service';
@Component({
	selector: 'hyr-shared-applicants',
	templateUrl: './shared-applicants.component.html',
	styleUrls: ['./shared-applicants.component.scss'],
})
export class SharedApplicantsComponent implements OnInit {
	applicantsList!: Applicants;
	formGroup: FormGroup = new FormGroup({});
	defaultCurrency = '';
	filters: Filters | null = null;
	searchQuery: { page?: number; shared_with_officers?: boolean } = {};
	urlParams: any = {};
	actions = ['show_profile', 'show_job_details'];
	searchData!: ElasticResponse;
	withDynamicFilter = true;
	sharedApplicantsSchema = sharedApplicantsSchema;
	isPageResetToOne = false;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		public sharedV2Service: SharedV2Service,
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

		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			this.searchData = JSON.parse(JSON.stringify(data));
			this.dynamicFilterService.allAggregations = data?.all_aggregations;
			this.applicantsList = response.responseData;
			this.sharedV2Service.setPagination(
				this.applicantsList.page,
				data?.hits?.total?.value,
				this.applicantsList.limit,
			);
		});
	}

	changePage(page: number): void {
		this.sharedV2Service.changePage(page);
		this.getApplicantsList(page, this.urlParams);
	}

	reset(event: FormGroup): void {
		this.sharedV2Service.reset(event);
	}
}
