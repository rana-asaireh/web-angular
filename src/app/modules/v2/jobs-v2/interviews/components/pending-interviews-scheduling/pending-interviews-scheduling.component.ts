import { Component, OnInit } from '@angular/core';
import { Applicant, Applicants } from '@shared/models/applicant';
import { LANGUAGE } from '@shared/constants/website-settings';
import { FormGroup } from '@angular/forms';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructureService } from '@modules/admin/org-structure/service/org-structure.service';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { pendingSchedulingInterviewsSchema } from '@modules/v2/search/schemas/pending-scheduling-interviews-schema';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { INTERVIEW_APPLICATION_STATUS } from '@shared/constants/interviews';
import { InterviewService } from '@modules/admin/talent-acquisition/services/interview.service';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { ExtraFieldsService } from '@v2/extra-fields-v2/services/extra-fields.service';
import { objectDeepCopy } from '@shared/utilities/object';

@Component({
	selector: 'hyr-pending-interviews-scheduling',
	templateUrl: './pending-interviews-scheduling.component.html',
	styleUrls: ['./pending-interviews-scheduling.component.scss'],
})
export class PendingInterviewsSchedulingComponent implements OnInit {
	applicantsList!: Applicants;
	defaultCurrency = '';
	currentLanguage = LANGUAGE.EN;
	formGroup: FormGroup = new FormGroup({});
	searchQuery: {
		page?: number;
		sort?: string;
		stage_action?: string;
		application_status?: string;
		type?: string;
	} = {};
	applicationTypeInput?: DynamicInput;
	applicationType = '';
	actions = [
		JOB_POST_GENERAL.SHOW_PROFILE,
		JOB_POST_GENERAL.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.SHOW_EVALUATION_FORMS,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
		APPLICANT_ACTIONS_KEYS.TEAM_FEEDS,
	];
	searchData!: ElasticResponse;
	withDynamicFilter = true;
	pendingInterviewsFilterSchema = objectDeepCopy(pendingSchedulingInterviewsSchema);
	websiteSettings!: WebsiteSettings;
	numberOfApplications = 0;
	interviewAdditionalInputs: DynamicInput[] = [];
	sortInput: DynamicInput = {
		key: 'shared_date',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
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
		private interviewService: InterviewService,
		private extraFieldsService: ExtraFieldsService,
	) {}

	ngOnInit(): void {
		this.initializeData();
	}

	initializeData() {
		if (this.talentAcquisitionService.isApplicationTypeFilterVisible) {
			this.applicationTypeInput = this.talentAcquisitionService.initializeApplicationTypeInput({
				value:
					this.activatedRoute.snapshot.queryParams.type ||
					this.talentAcquisitionService.getDefaultApplicationType(),
			});
		}
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadInterviewExtraFields();
		this.initializeQueryParametersSubscriber();
	}

	initializeQueryParametersSubscriber() {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchQuery.page = this.paginationService.pagination.page;
			this.searchQuery.sort = params.get('sort') || 'shared_date:-1';
			this.sortInput.answer = [this.searchQuery.sort];
			this.formGroup.patchValue({ [this.sortInput.key]: this.searchQuery.sort });
			this.searchQuery.type = params.get('type') || this.talentAcquisitionService.getDefaultApplicationType();
			this.getApplicantsList();
		});
	}

	applicationTypeChanged({ value }: { value: string }): void {
		this.filtersV2Service.submitSearch({ key: 'type', value });
	}

	loadInterviewExtraFields(): void {
		this.extraFieldsService.getInputs(EXTRA_FIELD_GROUP.INTERVIEW_FORM).subscribe(extraFields => {
			this.interviewAdditionalInputs = extraFields;
		});
	}

	addSortToUrl(event: { event: { event: Radio; value: string }; input: DynamicInput }) {
		this.filtersV2Service.submitSearch({ key: 'sort', value: event.event.value });
	}

	getApplicantsList(params: { lang: string } = { lang: LANGUAGE.EN }): void {
		this.searchQuery = {
			page: 1,
			stage_action: STAGE_ACTIONS.INTERVIEW,
			application_status: INTERVIEW_APPLICATION_STATUS.NOT_SCHEDULED,
			type: this.searchQuery.type,
			...this.activatedRoute.snapshot.queryParams,
			sort: this.searchQuery.sort,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe(data => {
			this.searchData = data;
			this.numberOfApplications = data?.hits?.total?.value;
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
			const jobPost = applicant.job_post;
			const { hiring_managers = [], ...basicDetails } = jobPost?.basic_details || {};
			if (hiring_managers?.length) {
				basicDetails.hiringManagers = this.orgStructureService.fillHiringMangers(jobPost);
			}
		});
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	openScheduleInterviewModal({ applicantData }: { applicantData: Applicant; index: number }): void {
		this.interviewService
			.openScheduleInterviewModal({
				applicantData,
				interviewAdditionalInputs: this.interviewAdditionalInputs,
			})
			.subscribe(() => {
				this.getApplicantsList();
			});
	}
}
