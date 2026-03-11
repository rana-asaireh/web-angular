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
import { getSharedApplicantsSchema } from '@v2/search/schemas/shared-applicants-schema';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TranslateService } from '@ngx-translate/core';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { SHARED_APPLICANTS_STATUS } from '@shared/constants/stages';

@Component({
	selector: 'hyr-advanced-shared-applicants-v2',
	templateUrl: './advanced-shared-applicants-v2.component.html',
	styleUrls: ['./advanced-shared-applicants-v2.component.scss'],
})
export class AdvancedSharedApplicantsV2Component implements OnInit {
	applicantsList!: Applicants;
	defaultCurrency = '';
	currentLanguage = LANGUAGE.EN;
	formGroup: FormGroup = new FormGroup({});
	searchQuery: {
		page?: number;
		sort?: string;
		shared_with_officers?: boolean;
		checklist_status?: string;
		type?: string;
	} = {};
	applicationTypeInput?: DynamicInput;
	urlParams: any = {};

	actions = [
		JOB_POST_GENERAL.SHOW_PROFILE,
		JOB_POST_GENERAL.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
		APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
	];
	searchData!: ElasticResponse;
	withDynamicFilter = true;
	sharedApplicantsSchema: FiltersSchema[] = [];
	websiteSettings!: WebsiteSettings;
	numberOfSharedOffer = 0;
	showSort = false;
	sortInput: DynamicInput = {
		key: 'shared_date',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{
					value: 'shared_date:1',
					label: this.translateService.instant('others.asc'),
					icon: 'ri-arrow-up-line',
				},
				{
					value: 'shared_date:-1',
					label: this.translateService.instant('others.desc'),
					icon: 'ri-arrow-down-line',
				},
			],
		},
		answer: ['shared_date:-1'],
	};
	numberOfSkillsToShow = 5;
	isCompletedSharedApplicant = false;
	constructor(
		public talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private translateService: TranslateService,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		if (this.talentAcquisitionService.isApplicationTypeFilterVisible) {
			this.applicationTypeInput = this.talentAcquisitionService.initializeApplicationTypeInput({
				value:
					this.activatedRoute.snapshot.queryParams.type ||
					this.talentAcquisitionService.getDefaultApplicationType(),
			});
		}
		this.searchQuery.checklist_status = this.activatedRoute.snapshot.data?.checkListStatus;
		this.isCompletedSharedApplicant = this.searchQuery.checklist_status === SHARED_APPLICANTS_STATUS.COMPLETED;
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.sharedApplicantsSchema = getSharedApplicantsSchema({
			canShowExpectedMonthlySalaryFilter: !this.websiteSettings.hide_salary_expectations_in_shared_applicants,
		});
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchQuery.page = this.paginationService.pagination.page;
			this.searchQuery.sort = params.get('sort') || 'shared_date:-1';
			this.searchQuery.type = params.get('type') || this.talentAcquisitionService.getDefaultApplicationType();

			this.sortInput.answer = [this.searchQuery.sort];
			this.formGroup.patchValue({ [this.sortInput.key]: this.searchQuery.sort });
			this.getApplicantsList();
		});
	}

	applicationTypeChanged({ value }: { value: string }): void {
		this.filtersV2Service.submitSearch({ key: 'type', value });
	}

	addSortToUrl(event: { event: { event: Radio; value: string }; input: DynamicInput }) {
		this.filtersV2Service.submitSearch({ key: 'sort', value: event.event.value });
	}

	getApplicantsList(page: number = 1, params: { lang: string } = { lang: LANGUAGE.EN }): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}
		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			type: this.searchQuery.type,
			...this.activatedRoute.snapshot.queryParams,
			sort: this.searchQuery.sort,
			checklist_status: this.searchQuery.checklist_status,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			this.searchData = data;
			this.numberOfSharedOffer = data?.hits?.total?.value;
			this.showSort = this.numberOfSharedOffer > 1;
			this.filtersV2Service.allAggregations = data?.all_aggregations;
			this.applicantsList = this.filtersV2Service.formatElasticHits(data.hits);
			this.fillHiringManagers();
			this.paginationService.setPagination(
				this.paginationService.pagination?.page,
				data?.hits?.total?.value,
				this.applicantsList.limit,
			);
		});
	}

	fillHiringManagers(): void {
		this.applicantsList.docs.forEach(applicant => {
			const basicDetails = applicant.job_post?.basic_details;
			if (basicDetails.hiring_managers?.length) {
				basicDetails.hiringManagers = this.orgStructureService.fillHiringMangers(applicant.job_post);
			}
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
		scrollTo();
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.getApplicantsList();
		}
	}
}
