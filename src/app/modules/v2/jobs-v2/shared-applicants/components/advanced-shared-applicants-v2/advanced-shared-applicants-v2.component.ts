import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicants } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { sharedApplicantsSchema } from '@v2/search/schemas/shared-applicants-schema';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';

@Component({
	selector: 'hyr-advanced-shared-applicants-v2',
	templateUrl: './advanced-shared-applicants-v2.component.html',
	styleUrls: ['./advanced-shared-applicants-v2.component.scss'],
})
export class AdvancedSharedApplicantsV2Component implements OnInit {
	applicantsList!: Applicants;
	defaultCurrency = '';
	searchQuery: { page?: number; shared_with_officers?: boolean } = {};
	urlParams: any = {};
	actions = [
		JOB_POST_GENERAL.SHOW_PROFILE,
		JOB_POST_GENERAL.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
	];
	searchData!: ElasticResponse;
	withDynamicFilter = true;
	sharedApplicantsSchema = sharedApplicantsSchema;
	websiteSettings!: WebsiteSettings;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.activatedRoute.queryParams.subscribe(_ => {
			this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
				const pageNum = Number(params?.get('page'));
				if (this.filtersV2Service.submitClicked) {
					this.filtersV2Service.pagination.page = 1;
					this.filtersV2Service.changePageInUrl(pageNum, 1);
					this.filtersV2Service.submitClicked = false;
				} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
					this.filtersV2Service.pagination.page = pageNum;
				}
				this.getApplicantsList();
			});
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.defaultCurrency = settings.default_currency;
			this.websiteSettings = settings;
		});
	}

	getApplicantsList(page: number = 1, params: { lang: string } = { lang: LANGUAGE.EN }): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}
		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			...this.activatedRoute.snapshot.queryParams,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			this.searchData = data;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.applicantsList = this.filtersV2Service.formatElasticHits(data.hits);
			this.filtersV2Service.setPagination(
				this.filtersV2Service.pagination?.page,
				data?.hits?.total?.value,
				this.applicantsList.limit,
			);
		});
	}

	changePage(page: number): void {
		this.filtersV2Service.changePage(page);
		this.getApplicantsList(page, this.urlParams);
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.getApplicantsList();
		}
	}
}
