import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Params } from '@angular/router';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { getDashboardSchema } from '@v2/search/schemas/dashboard-schema';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { apiPaths } from '@shared/api-paths';
import { DASHBOARD_JOB_SECTIONS, DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials, STATUS } from '@shared/constants/general';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { STAGE_ORDER } from '@shared/constants/stages';
import { StageTemplate, StageTemplateList } from '@shared/models/stages.model';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { StagesBuilderService } from 'src/app/modules/admin/stages-builder/stages-builder.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SelectedFilterTag } from '@shared/models/tag.model';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { OrgStructure } from '@shared/models/org-structure';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { User, UsersList } from '@shared/models/user.model';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FilterPayload, LastStageJobsResponse, JobSourcingItem } from '@shared/models/dashboard-data.model';
import { SocialMediaSettings } from '@shared/models/social-media-settings';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { MultiEmployerService } from 'src/app/modules/v2/multi-Employer/service/multi-employer.service';
import { SectionsParamsJobAnalytics } from '@shared/models/job-analytics-models'; // Import MultiEmployerService
import { downloadFileUsingBlob } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-job-analytics',
	templateUrl: './job-analytics.component.html',
	styleUrls: ['./job-analytics.component.scss'],
})
export class JobAnalyticsComponent implements OnInit, OnDestroy {
	allData: any;
	currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	STAGE_ORDER = STAGE_ORDER;
	jobSourcingDetails!: JobSourcingItem[];
	Object = Object;
	apiPaths = apiPaths;
	jobDetails!: { description: string; total: number; icon: string; status: string }[];
	applicationsStats!: { name: string; path: string }[];
	modal!: NgbModalRef;
	pagination = getPaginationInitials();
	percentagesGender!: {
		key: string;
		percentage: number;
		iconClass: { icon: string; color: string };
		class: string;
	}[];
	dropdownYears = ['vacancyAnalysisYear', 'applicationStatsYearFilter', 'jobsByCountriesAndCitiesYearFilter'];
	dropdownStageTemplates = ['recruitmentFunnelStageTemplate', 'hiringStatusStageTemplate', 'lastStageStatusTemplate'];
	selectedRecruiters: { [key: string]: SelectedFilterTag } = {};
	selectedJobs: { [key: string]: SelectedFilterTag } = {};
	selectedRecruitersTags: SelectedFilterTag[] = [];
	selectedJobsTags: SelectedFilterTag[] = [];
	websiteSettings!: WebsiteSettings;
	formGroup = new FormGroup({});
	isDestroyed = new Subject();
	vacancyAnalysisCountryCity: DynamicInput = {
		key: 'vacancy_analysis_type',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'country', label: 'dashboard.country' },
				{ value: 'city', label: 'dashboard.city' },
			],
			classes: 'h-md',
		},
		answer: ['country'],
	};
	vacancyAnalysisYear: DynamicInput = {
		key: 'vacancy_analysis_year',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			canClearAll: false,
			isSearchable: false,
		},
	};
	applicationStatsFilter: DynamicInput = {
		key: 'time_frame',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			withSameSize: true,
			values: [
				{ value: 'all_time', label: 'dashboard.all_time' },
				{ value: 'yearly', label: 'dashboard.yearly_v1' },
				{ value: 'quarterly', label: 'dashboard.quarterly' },
				{ value: 'custom', label: 'dashboard.custom' },
			],
		},
		answer: ['all_time'],
	};
	applicationStatsYearFilter: DynamicInput = {
		key: 'year',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			canClearAll: false,
			isSearchable: false,
		},
	};

	jobsByCountriesAndCitiesYearFilter: DynamicInput = {
		key: 'jobs_by_country_year',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		placeholder: 'others.from',
		config: {
			hideTopLabel: true,
			canClearAll: false,
			isSearchable: false,
		},
	};

	jobsByCountryFrom: DynamicInput = {
		key: 'jobs_by_country_from',
		type: INPUT_BUILDER_TYPES.DATE,
		label: '',
		placeholder: 'others.from',
		config: {
			hideTopLabel: true,
		},
	};
	jobsByCountryTo: DynamicInput = {
		key: 'jobs_by_country_to',
		type: INPUT_BUILDER_TYPES.DATE,
		label: '',
		placeholder: 'others.to',
		config: {
			hideTopLabel: true,
		},
	};

	applicationStatsDateFrom: DynamicInput = {
		key: 'custom_from',
		type: INPUT_BUILDER_TYPES.DATE,
		label: '',
		placeholder: 'dashboard.from',
		config: {
			hideTopLabel: true,
		},
	};

	applicationStatsDateTo: DynamicInput = {
		key: 'custom_to',
		type: INPUT_BUILDER_TYPES.DATE,
		label: '',
		placeholder: 'dashboard.to',
		config: {
			hideTopLabel: true,
		},
	};
	jobsByCountriesAndCitiesFilter: DynamicInput = {
		key: 'jobsByCountriesAndCitiesFilter',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'yearly', label: 'dashboard.yearly_v1' },
				{ value: 'custom', label: 'dashboard.custom' },
			],
			classes: 'h-md',
		},
		answer: ['yearly'],
	};
	jobsByCountriesAndCitiesStatus: DynamicInput = {
		key: 'jobs_by_country_status',
		placeholder: 'dashboard.job_status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	activitiesFilter: DynamicInput = {
		key: 'activity_days_limit',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: '1', label: 'dashboard.last_24hr' },
				{ value: '2', label: 'dashboard.last_48hr' },
				{ value: '7', label: 'dashboard.last_week' },
			],
			classes: 'h-md',
		},
		answer: ['1'],
	};
	recruitmentRecruiter: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'dashboard.recruiter',
		config: {
			classes: 'h-md',
			isWithClearAfterSelect: true,
		},
	};
	recruitmentJobs: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'dashboard.job',
		config: {
			classes: 'h-md',
			isWithClearAfterSelect: true,
		},
	};
	recruitmentFunnelStageTemplate: DynamicInput = {
		key: 'funnel_analytics_stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	hiringStatusStageTemplate: DynamicInput = {
		key: 'hiring_status_stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	hiringStatusEmployer: DynamicInput = {
		key: 'hiring_status_employer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
			isSearchable: true,
		},
	};
	lastStageStatusEmployer: DynamicInput = {
		key: 'last_stage_status_employer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
			isSearchable: true,
		},
	};
	lastStageStatusTemplate: DynamicInput = {
		key: 'last_stage_status_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	dashboardSchema: FiltersSchema[] = [];
	offCanvasSchema: OffcanvasWrapper = {
		title: 'dashboard.side_filter',
	};
	isFilterOpen = false;
	orgStructure: any | undefined;
	orgStructureLevelSchemas: DynamicInput[] = [];
	orgStructureLevelSwitchSchemas: DynamicInput[] = [];
	isHiringManager = false;
	showMyJobsPermission = false;
	OrgStructuresList: OrgStructure[] = [];
	selectedOrgStructure: OrgStructure | undefined | null = undefined;
	lastActivitiesPage = 1;
	sectionsParams: SectionsParamsJobAnalytics = {
		jobsVsApplicationsParams: {},
		jobsByCountriesAndCities: {},
		vacancyAnalysisParams: {},
		currentHiringStatusParams: {},
		funnelAnalytics: {},
		recruitmentConversions: {},
		lastStageStatusParams: {},
		hiringStatusEmployerParams: {},
		lastStageStatusEmployerParams: {},
	};
	isFilterLoaded = false;
	allDataSubscription: Subscription | undefined;
	userPermissions: { [key: string]: boolean } = {};
	ADMIN_ROLES = ADMIN_ROLES;
	unitsChildernFormGroup = new FormGroup({});
	lastStageStatusSummary: { key: string; doc_count: number; order: number; bucketKey: string }[] = [];
	lastStageStatusClasses = {
		[STAGE_ORDER.SUCCESSFUL]: 'bg-success-100 text-success',
		[STAGE_ORDER.UNSUCCESSFUL]: 'bg-danger-100 text-danger',
	};
	socialMediaSettings: SocialMediaSettings = {
		show_facebook_icon: false,
		show_twitter_icon: false,
		show_whatsapp_icon: false,
		show_linkedIn_icon: false,
		show_email_icon: false,
		show_gulf_icon: false,
	};
	hasJobSourcingData = false;
	isSiteMangerSystem = false;
	DASHBOARD_JOB_STATUS = DASHBOARD_JOB_STATUS;
	DASHBOARD_JOB_SECTIONS = DASHBOARD_JOB_SECTIONS;
	exportingFunnelAnalytics = false;

	constructor(
		private dashboardV2Service: DashboardV2Service,
		private currentUserService: CurrentUserService,
		public route: ActivatedRoute,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private orgStructureService: OrgStructureService,
		private usersService: UsersService,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private multiEmployerService: MultiEmployerService,
	) {}

	ngOnInit(): void {
		this.userPermissions = this.currentUserService.getUserDashboardPermissions();
		this.initData();
		this.route.queryParamMap.subscribe(() => {
			const orgStructureId = this.route.snapshot.queryParams?.org_structure;
			this.getOrgStructure({ orgStructureId });
		});
		this.getDataAnalytics();
	}
	initData(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isSiteMangerSystem = this.currentUserService.isSiteMangerSystem();
		this.showMyJobsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS);
		this.isHiringManager = this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER);
		if (this.userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_CONVERSIONS]) {
			this.getRecruitersList();
			this.getJobstitlesList();
		}

		this.allDataSubscription = this.dashboardV2Service.allDataObservable$
			.pipe(takeUntil(this.isDestroyed))
			.subscribe(data => {
				this.allData = data;
				this.dropdownYears.forEach(dropdownYear => {
					if (this.allData?.years_dropdown && !this[dropdownYear]?.options?.length) {
						this[dropdownYear] = {
							...this[dropdownYear],
							options: this.allData?.years_dropdown?.map((item: any) => {
								return {
									_id: item,
									option: item,
								};
							}),
							answer: [this.allData?.years_dropdown.at(-1)],
						};
					}
				});

				this.jobsByCountriesAndCitiesStatus.options = this.allData?.job_status?.map((item: any) => {
					return {
						_id: item?._id,
						option: item?.translations?.[this.currentLang].name,
					};
				});
				// for initial load
				const jobStatus = this.route.snapshot.queryParams?.job_status;
				if (jobStatus && !this.formGroup.getRawValue()?.jobs_by_country_status) {
					this.handleJobStatus({ jobStatus });
				}
				this.jobsByCountriesAndCitiesStatus = { ...this.jobsByCountriesAndCitiesStatus };

				this.dropdownStageTemplates.forEach(stageTemplateInput => {
					this[stageTemplateInput].options = this.allData?.template_list?.docs?.map((stages: any) => {
						return {
							_id: stages?._id,
							option: stages?.translations?.[this.currentLang]?.name,
						};
					});
					this[stageTemplateInput] = { ...this[stageTemplateInput] };
				});

				this.assignDropdownOptions({
					inputKey: 'lastStageStatusEmployer',
					dataKey: 'last_stage_status_employer',
				});
				this.assignDropdownOptions({ inputKey: 'hiringStatusEmployer', dataKey: 'hiring_status_employer' });

				this.jobDetails = [
					{
						description: 'dashboard.total_no_of_requested_jobs',
						total: this.allData?.total_number_of_requisitions,
						icon: 'ri-arrow-right-line',
						status: DASHBOARD_JOB_STATUS.REQUESTED,
					},
					{
						description: 'dashboard.total_no_of_successful',
						total: this.allData?.total_number_of_successful,
						icon: 'ri-checkbox-circle-line',
						status: DASHBOARD_JOB_STATUS.SUCCESSFUL,
					},
					{
						description: 'dashboard.total_no_of_published',
						total: this.allData?.total_published_jobs,
						icon: 'ri-check-double-line',
						status: DASHBOARD_JOB_STATUS.PUBLISHED,
					},
					{
						description: 'dashboard.total_no_of_balance',
						total: this.allData?.total_number_of_balance,
						icon: 'ri-checkbox-blank-circle-fill',
						status: DASHBOARD_JOB_STATUS.BALANCE,
					},
					{
						description: 'dashboard.total_no_of_on_hold',
						total: this.allData?.total_on_hold_count,
						icon: 'ri-file-shield-line',
						status: DASHBOARD_JOB_STATUS.HOLD,
					},
					{
						description: 'dashboard.total_no_of_cancelled',
						total: this.allData?.cancelled_job,
						icon: 'ri-close-circle-fill',
						status: DASHBOARD_JOB_STATUS.CANCELED,
					},
					{
						description: 'dashboard.total_no_of_transfer',
						total: this.allData?.total_number_of_transfer,
						icon: 'ri-send-plane-fill',
						status: DASHBOARD_JOB_STATUS.TRANSFER,
					},
					{
						description: 'dashboard.total_no_of_sourcing',
						total: this.allData?.total_number_of_sourcing,
						icon: 'ri-list-check-3',
						status: DASHBOARD_JOB_STATUS.SOURCING,
					},
					{
						description: 'dashboard.total_number_of_open_vacancies',
						total: this.allData?.total_number_of_vacancies,
						icon: 'ri-briefcase-fill',
						status: DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE,
					},
					...(this.websiteSettings?.show_referred_candidates_from_candidate_side
						? [
								{
									description: 'dashboard.total_no_of_referred_candidates',
									total: this.allData?.total_number_of_referred_candidates,
									icon: 'ri-list-check-3',
									status: DASHBOARD_JOB_STATUS.REFERRED_CANDIDATES,
								},
						  ]
						: []),
				];

				this.applicationsStats = [
					{ name: 'dashboard.by_country', path: this.allData?.percentages?.applications?.country },
					{ name: 'dashboard.by_city', path: this.allData?.percentages?.applications?.city },
					{ name: 'dashboard.by_nationality', path: this.allData?.percentages?.applications?.nationality },
					{ name: 'dashboard.by_age_groups', path: this.allData?.percentages?.applications?.age_group },
					{
						name: 'dashboard.by_education_backgrounds',
						path: this.allData?.percentages?.applications?.education,
					},
				];

				this.allData.common_keywords = this.allData?.search?.common_keywords?.docs?.map((item: any) => {
					return { name: item._id, percentage: (item.count / this.allData.search.total_searches).toFixed(2) };
				});

				this.generateLastStageStatusSummary();
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					this.allData.latest_activities?.totalDocs,
					this.allData.latest_activities?.limit,
				);
				this.generateJobSourcingChannelsData(this.allData?.job_sourcing_channels?.docs);
			});
		this.socialMediaSettings = this.websiteSettings?.social_media;
	}
	assignDropdownOptions({ inputKey, dataKey }: { inputKey: string; dataKey: string }): void {
		const options = this.mapEmployerOptions({ data: this.allData?.[dataKey] });
		this[inputKey] = {
			...this[inputKey],
			options,
		};
	}
	mapEmployerOptions({ data }: { data: ElasticResponse }): Option[] {
		const formattedData = this.filtersV2Service.formatElasticHits(data?.hits);
		return (
			formattedData?.docs?.map(({ _id, employer_info }: User) => {
				const companyName = employer_info?.employer_company?.name ?? '';
				return {
					_id,
					option: companyName,
					label: companyName,
				};
			}) ?? []
		);
	}
	generateLastStageStatusSummary(): void {
		this.lastStageStatusSummary = (this.allData?.last_stage_status?.stages?.last_stage_counts?.buckets || []).map(
			({ value, order, key }: AggregationBucket & { order: number; key: string }) => {
				const { key: bucketKey, doc_count } = value?.buckets?.[0];
				return {
					key,
					doc_count,
					order,
					bucketKey,
				};
			},
		);
	}

	handleJobStatus({ jobStatus }: { jobStatus: string }) {
		this.jobsByCountriesAndCitiesStatus = {
			...this.jobsByCountriesAndCitiesStatus,
			config: {
				...this.jobsByCountriesAndCitiesStatus.config,
				isDisabled: !!jobStatus,
			},
		};
		this.formGroup.patchValue({ jobs_by_country_status: jobStatus });
	}

	handelFilterButton() {
		this.isFilterOpen = true;
		if (!this.isFilterLoaded) {
			this.getDashboardSchema();
			this.isFilterLoaded = true;
		}
	}

	getDashboardSchema(): void {
		this.dashboardSchema = getDashboardSchema();
	}

	getOrgStructure({ orgStructureId }: { orgStructureId: string }): void {
		if (!orgStructureId) {
			this.orgStructureLevelSchemas = [];
			return;
		}
		this.orgStructureService.getItem(orgStructureId).subscribe(
			orgStructure => {
				this.selectedOrgStructure = orgStructure;
				if (orgStructure.levels.length) {
					this.generateOrgStructuresLevels();
				}
			},
			() => {
				this.orgStructureLevelSchemas = [];
			},
		);
	}

	generateOrgStructuresLevels(): void {
		const params = this.route.snapshot.queryParams;
		const levelInputs: DynamicInput[] = [];
		const levelSwitchInputs: DynamicInput[] = [];
		let isParentLevelHasValue = false;
		const orgStructureUnitKeys: string[] = [];
		const selectedLevelKeys: string[] = [];
		this.selectedOrgStructure?.levels.forEach((level, index) => {
			orgStructureUnitKeys.push(`org_structure_units_l${index}`);
			selectedLevelKeys.push(`selected_level_${level._id}`);
		});
		this.selectedOrgStructure?.levels.forEach((level, index) => {
			const orgStructureUnitKey = `org_structure_units_l${index}`;
			const selectedLevelKey = `selected_level_${level._id}`;
			const currentLevelValue = params[orgStructureUnitKey];
			const canShowCurrentLevelOptions = index === 0 || isParentLevelHasValue;
			const selectedParentLevelUintId = levelInputs?.[index - 1]?.answer?.[0];
			const orgStructureUnitOptions: Option[] = canShowCurrentLevelOptions
				? level.units
						.filter(unit => unit.parent === selectedParentLevelUintId)
						.map(unit => ({ _id: unit._id || '', option: unit.name || '', label: unit.name || '' }))
				: [];
			const schema: DynamicInput = {
				config: { hideTopLabel: true, isFilterField: true },
				key: orgStructureUnitKey,
				label: level.name,
				searchable: true,
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: orgStructureUnitOptions,
				answer: canShowCurrentLevelOptions && currentLevelValue ? [currentLevelValue] : [],
				schemaConfig: {
					affectedFiltersToReset: [...orgStructureUnitKeys.slice(index + 1), ...selectedLevelKeys],
					checkAffectedFiltersToResetOnSubmit: true,
				},
			};

			const levelSwitchInput: DynamicInput = {
				key: selectedLevelKey,
				label: '',
				value: params[selectedLevelKey] === 'true',
				type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
				config: {
					hideTopLabel: true,
					isSwitch: true,
					switchSize: 'sm',
				},
				answer: [],
			};
			isParentLevelHasValue = canShowCurrentLevelOptions && currentLevelValue;
			levelInputs.push(schema);
			levelSwitchInputs.push(levelSwitchInput);
		});
		this.orgStructureLevelSchemas = levelInputs;
		this.orgStructureLevelSwitchSchemas = levelSwitchInputs;
	}

	sectionsFilterApiTemplate({
		sectionKey,
		apiPath,
		wantedKey,
	}: {
		sectionKey: string;
		apiPath: string;
		wantedKey?: string;
	}): void {
		this.generateSectionsParams();
		this.dashboardV2Service.templateApi(
			apiPath,
			objectWithoutNullableDataV2(this.getSectionParams({ sectionKey })),
			wantedKey,
		);
	}

	showComponentTemplate(data: { dependentInput: DynamicInput; equalValueToHide: string[] }): boolean {
		return data.equalValueToHide.includes(this.formGroup?.value?.[data.dependentInput.key]);
	}

	getSectionParams({ sectionKey }: { sectionKey?: string }): { [key: string]: string | string[] } {
		return { ...this.route.snapshot.queryParams, ...((sectionKey && this.sectionsParams[sectionKey]) || {}) };
	}

	openDashboardModal({ status, section }: { status: string; section?: string }): void {
		if (status === DASHBOARD_JOB_STATUS.REFERRED_CANDIDATES) {
			this.openReferredCandidatesModal();
			return;
		}

		if (status === DASHBOARD_JOB_STATUS.TRANSFER) {
			this.modal = this.dashboardV2Service.openJobApplicationsModal({
				title: `dashboard.${status}_applications`,
			});
			this.initApplications();
			return;
		}
		this.modal = this.dashboardV2Service.openJobDetailsModal({
			title: this.getTitleJobDetailsModal({ status, section }),
			status,
			section,
		});
		this.initJobDetails({ status, section });
	}
	getTitleJobDetailsModal({ status, section }: { status: string; section?: string }): string {
		const defaultTitle = `dashboard.${status}_jobs${status === 'canceled' ? '_v1' : ''}`;
		if (section === DASHBOARD_JOB_SECTIONS.JOB_VACANCY_STATS) {
			switch (status) {
				case DASHBOARD_JOB_STATUS.PUBLISHED:
					return 'dashboard.published_jobs_breakdown';
				case DASHBOARD_JOB_STATUS.PUBLISHED_ACTIVE:
					return 'dashboard.active_vacancies_breakdown_v2';
				case DASHBOARD_JOB_STATUS.EXPIRED:
					return 'dashboard.expired_vacancies_title';
				default:
					return defaultTitle;
			}
		}
		return defaultTitle;
	}

	initApplications(): void {
		this.modal.componentInstance.path = apiPaths.dashboard.exportApplicationsDetailsToExcel;
		this.modal.componentInstance.paramInput = { internal: true, searchInput: 'term' };
		this.modal.componentInstance.searchKey = 'term';
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.loadApplications({ params: { internal: true } });
		this.modal.componentInstance.pageChanged.subscribe(({ page = 1, term = '' }: FilterPayload) => {
			this.loadApplications({ params: { page, term, internal: true } });
		});
		this.modal.componentInstance.searchButtonClicked.subscribe(({ term }: FilterPayload) => {
			this.loadApplications({ params: { page: 1, term, internal: true } });
		});
	}

	loadApplications({
		params,
		withCurrentHiringStatusParams,
	}: {
		params: {
			stage?: string;
			page?: number;
			term?: string;
			internal?: boolean;
			order?: string;
		};
		withCurrentHiringStatusParams?: boolean;
	}): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getApplicationsDetails({
				...objectWithoutNullableDataV2({
					...params,
					...(withCurrentHiringStatusParams && { ...this.sectionsParams.currentHiringStatusParams }),
				}),
				...this.route.snapshot.queryParams,
			})
			.subscribe(
				(data: ElasticResponse) => {
					if (this.modal) {
						this.modal.componentInstance.rows = this.dashboardV2Service.mapApplicationsToDashboardColumns(
							data,
						);
						this.pagination.page = params.page || 1;
						this.pagination.collectionSize = data.hits.total.value;
						this.pagination.pageSize = 10;
						this.modal.componentInstance.pagination = this.pagination;
						this.modal.componentInstance.loading = false;
					}
				},
				() => {
					this.modal.componentInstance.loading = false;
				},
			);
	}

	initJobDetails({ status, section }: { status: string; section?: string }): void {
		this.modal.componentInstance.path = apiPaths.dashboard.exportJobPostDetailsToExcel.replace('{status}', status);
		this.modal.componentInstance.paramInput = { searchInput: 'name' };
		this.modal.componentInstance.dashboardFilterQueryString = {
			...this.route.snapshot.queryParams,
			...(section && {
				section,
			}),
		};
		this.loadJobsDetails(status, { section });
		this.modal.componentInstance.pageChanged.subscribe(({ page, name }: FilterPayload) => {
			this.loadJobsDetails(status, { page, name, section });
		});
		this.modal.componentInstance.searchButtonClicked.subscribe(({ search }: FilterPayload) => {
			this.loadJobsDetails(status, { page: 1, name: search, section });
		});
	}

	loadJobsDetails(status: string, params: { page?: number; name?: string; section?: string } = {}): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getJobsDetails(status, { ...objectWithoutNullableDataV2(params), ...this.route.snapshot.queryParams })
			.subscribe(
				(elastic: ElasticResponse) => {
					if (this.modal) {
						this.modal.componentInstance.rows = this.dashboardV2Service.mapJobsDetailsToDashboardColumns(
							elastic,
							status,
							params?.section,
						);
						this.pagination.page = params?.page || 1;
						this.pagination.collectionSize = elastic?.hits?.total?.value;
						this.pagination.pageSize = 10;
						this.modal.componentInstance.pagination = this.pagination;
						this.modal.componentInstance.loading = false;
					}
				},
				() => {
					this.modal.componentInstance.loading = false;
				},
			);
	}

	openOffersDetailsModal({ isRejectedOfferType = true }: { isRejectedOfferType?: boolean }): void {
		this.modal = this.dashboardV2Service.openOffersModal({ isRejectedOfferType });
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.modal.componentInstance.isShowSearchInput = false;
		this.loadOffers({ page: 1 }, isRejectedOfferType);
		this.modal.componentInstance.searchButtonClicked.subscribe((data: FilterPayload) => {
			this.prepareOfferForLoad({ ...data, isRejectedOfferType });
		});
		this.modal.componentInstance.pageChanged.subscribe((data: FilterPayload) => {
			this.prepareOfferForLoad({ ...data, isRejectedOfferType });
		});
		this.modal.componentInstance.exportButtonClicked.subscribe((data: FilterPayload) => {
			this.prepareOfferForExport({ ...data, isRejectedOfferType });
		});
	}

	prepareOfferParams({
		job_title,
		rejection_date_from,
		rejection_date_to,
		acceptance_date_from,
		acceptance_date_to,
		page,
		active,
		user_type,
		isRejectedOfferType,
	}: FilterPayload): Params {
		const params = {
			job_title,
			page,
			active,
			user_type,
			...(rejection_date_from?.day && {
				rejection_date_from: yearMonthDay(rejection_date_from),
			}),
			...(rejection_date_to?.day && { rejection_date_to: yearMonthDay(rejection_date_to) }),
			...(acceptance_date_from?.day && { acceptance_date_from: yearMonthDay(acceptance_date_from) }),
			...(acceptance_date_to?.day && { acceptance_date_to: yearMonthDay(acceptance_date_to) }),
			offer_status: isRejectedOfferType ?? true ? STATUS.REJECTED : STATUS.ACCEPTED,
		};

		return params;
	}

	prepareOfferForLoad({
		job_title,
		rejection_date_from,
		rejection_date_to,
		acceptance_date_from,
		acceptance_date_to,
		page,
		active,
		user_type,
		isRejectedOfferType,
	}: FilterPayload): void {
		const params = this.prepareOfferParams({
			job_title,
			rejection_date_from,
			rejection_date_to,
			acceptance_date_from,
			acceptance_date_to,
			page,
			active,
			user_type,
			isRejectedOfferType,
		});
		this.loadOffers(objectWithoutNullableDataV2(params), isRejectedOfferType ?? true);
	}

	prepareOfferForExport({
		job_title,
		rejection_date_from,
		rejection_date_to,
		acceptance_date_from,
		acceptance_date_to,
		active,
		user_type,
		isRejectedOfferType,
	}: FilterPayload): void {
		const params = this.prepareOfferParams({
			job_title,
			rejection_date_from,
			rejection_date_to,
			acceptance_date_from,
			acceptance_date_to,
			active,
			user_type,
			isRejectedOfferType,
		});
		this.dashboardV2Service
			.exportToExcel({
				path: apiPaths.dashboard.exportOffersToExcel,
				params: objectWithoutNullableDataV2(params),
			})
			.subscribe(() => {
				this.toastService.showToastMessage({
					message: this.translateService.instant('dashboard.export_dashboard_to_excel'),
				});
			});
	}

	loadOffers(params: { page?: number; job_title?: string }, isRejectedOfferType: boolean): void {
		this.modal.componentInstance.loading = true;
		const requestParams = {
			...params,
			...this.route.snapshot.queryParams,
		};
		this.dashboardV2Service.getOffersData({ params: requestParams }, isRejectedOfferType).subscribe(
			data => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardV2Service.mapOffersDetailsToDashboardColumns(
						data,
						isRejectedOfferType,
					);
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = 10;
					this.modal.componentInstance.pagination = this.pagination;
					this.modal.componentInstance.loading = false;
				}
			},
			() => {
				this.modal.componentInstance.loading = false;
			},
		);
	}

	exportToExcel(): void {
		if (this.websiteSettings.stage_templates_enabled) {
			this.stagesBuilderService
				.getTemplates({ limit: '1000' })
				.subscribe((stageTemplateList: StageTemplateList) => {
					const stageTemplateInput: DynamicInput = {
						key: 'stage_templates',
						label: 'man_power_plan.stage_template',
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						options: stageTemplateList.docs.map((template: StageTemplate) => {
							return {
								_id: template._id || '',
								option: template.name,
							};
						}),
						config: {
							multiple: true,
							closeOnSelect: false,
						},
					};
					const modalReference = this.modalService.open(ModalComponent);
					modalReference.componentInstance.type = MODAL_TYPES.FORM;
					modalReference.componentInstance.inputs = [stageTemplateInput];
					modalReference.componentInstance.header = this.translateService.instant(
						'man_power_plan.stage_template',
					);
					modalReference.componentInstance.confirmationType = 'submit';
					modalReference.result
						.then((formValue: { stage_templates: string[] }) => {
							this.submitExportRequest(formValue.stage_templates);
						})
						.catch(() => {});
				});
		} else {
			this.submitExportRequest();
		}
	}

	exportFunnelAnalyticsToExcel(): void {
		this.exportingFunnelAnalytics = true;
		this.generateSectionsParams();
		const params = objectWithoutNullableDataV2({
			...this.generateDataAnalyticsParams({ params: { ...this.route.snapshot.queryParams } }),
			...this.sectionsParams.funnelAnalytics,
		});
		this.dashboardV2Service.exportToExcelBlob({ path: apiPaths.dashboard.exportFunnelAnalytics, params }).subscribe(
			(blob: Blob) => {
				const datePart = new Date().toISOString().slice(0, 10);
				downloadFileUsingBlob(`funnel-analytics-${datePart}.xlsx`, blob);
				this.toastService.show(this.translateService.instant('dashboard.export_dashboard_to_excel'), {
					classname: 'bg-success text-light',
				});
				this.exportingFunnelAnalytics = false;
			},
			() => {
				this.toastService.show(this.translateService.instant('dashboard.data_loading_failed_pls_try_again'), {
					classname: 'bg-danger text-light',
				});
				this.exportingFunnelAnalytics = false;
			},
		);
	}

	submitExportRequest(stageTemplates?: string[]): void {
		let params = this.generateDataAnalyticsParams({ params: { ...this.route.snapshot.queryParams } });
		if (stageTemplates?.length) {
			params = { ...params, stage_templates: stageTemplates };
		}
		this.dashboardV2Service
			.exportToExcel({
				params,
				path: apiPaths.dashboard.exportDashboardJobs,
			})
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('dashboard.export_dashboard_to_excel'), {
					classname: 'bg-success text-light',
				});
			});
	}

	addValuesToArray(data: { selectedArrayKey: string; selectedArrayTagsKey: string; $event: any }): void {
		if (data.$event.event.id && !this[data.selectedArrayKey][data.$event.event.id]) {
			this[data.selectedArrayKey][data.$event.event.id] = {
				key: '',
				label: data?.$event?.input?.options?.find((item: any) => item._id === data.$event.event.id)?.option,
				id: data?.$event?.event?.id,
			};
			this[data.selectedArrayTagsKey] = this.Object.values(this[data.selectedArrayKey]);
		}
	}

	removeValueFromArray(data: { selectedArrayKey: string; selectedArrayTagsKey: string; $event: any }): void {
		delete this[data.selectedArrayKey][data.$event.id];
		this[data.selectedArrayTagsKey] = this.Object.values(this[data.selectedArrayKey]);
	}

	compareButtonClicked(): void {
		this.dashboardV2Service.templateApi(
			apiPaths.dashboard.recruitmentConversions,
			{
				job_posts: Object.keys(this.selectedJobs),
				recruiters: Object.keys(this.selectedRecruiters),
				...this.route.snapshot.queryParams,
				limit: '3',
			},
			'recruitment_conversions',
		);
		this.generateSectionsParams();
	}

	resetSearch(): void {
		this.orgStructureLevelSchemas = [];
		this.getDataAnalytics(true);
	}

	searchSubmit(): void {
		this.getDataAnalytics();
	}

	generateDataAnalyticsParams({ params }: { params: Params }): Params {
		const org_structure_units: string[] = [];
		let org_structure_selected_level = '';
		for (const param in params) {
			if (Object.prototype.hasOwnProperty.call(params, param)) {
				if (param.includes('org_structure_units')) {
					org_structure_units.push(params[param]);
					delete params[param];
				}
				if (param.includes('selected_level')) {
					org_structure_selected_level = params[param] === 'true' ? param.replace('selected_level_', '') : '';
					delete params[param];
				}
			}
		}
		return {
			...params,
			org_structure_units,
			...(org_structure_selected_level && { org_structure_selected_level }),
		};
	}

	getDataAnalytics(reset = false): void {
		const params = !reset ? { ...this.route.snapshot.queryParams } : {};
		this.handleJobStatus({ jobStatus: params?.job_status });
		this.generateSectionsParams();
		this.dashboardV2Service.prepareApi.call({
			filterParams: {
				...this.generateDataAnalyticsParams({ params }),
			},
			sectionsParams: this.sectionsParams,
			userPermissions: this.userPermissions,
		});
		if (this.userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_ACTIVITIES]) {
			this.lastActivitiesApiCall({});
		}
	}

	getRecruitersList(event?: { data: { term: string } }): void {
		this.usersService
			.getUsersList({ name: event?.data?.term || '', role_key: 'recruiter', status: 'all' })
			.subscribe((data: UsersList) => {
				this.recruitmentRecruiter = {
					...this.recruitmentRecruiter,
					options: data.docs?.map(recruiter => {
						return {
							_id: recruiter._id,
							option: recruiter.full_name || '',
						};
					}),
				};
			});
	}

	fetchStatusEmployers(event: { data: { term: string } }, statusEmployerInput: DynamicInput): void {
		const searchTerm = event?.data?.term || '';
		this.multiEmployerService.getEmployersList({ term: searchTerm }).subscribe(data => {
			statusEmployerInput = {
				...statusEmployerInput,
				options: this.mapEmployerOptions({ data }),
			};
		});
	}

	getJobstitlesList(event?: { data: { term: string } }): void {
		this.dashboardV2Service
			.getJobstitles({
				term: event?.data?.term || '',
				has_closed_vacancies: true,
				has_recruiters: true,
			})
			.subscribe(data => {
				this.recruitmentJobs = {
					...this.recruitmentJobs,
					options: data.docs?.map(item => {
						return {
							_id: item._id,
							option: item?.translations?.[this.currentLang]?.title || item?.basic_details?.title,
						};
					}),
				};
			});
	}

	selectedLastActivitiesChange(): void {
		this.paginationService.setPagination(1);
		this.lastActivitiesPage = 1;
		this.lastActivitiesApiCall({});
	}

	lastActivitiesApiCall({ params }: { params?: { [key in string]: string | number } }) {
		this.dashboardV2Service.templateApi(
			apiPaths.dashboard.lastActivities,
			{
				...params,
				activity_days_limit: this.formGroup.getRawValue().activity_days_limit || '1',
				...this.route.snapshot.queryParams,
			},
			'latest_activities',
		);
	}

	changePage(page: number): void {
		this.lastActivitiesPage = page;
		this.lastActivitiesApiCall({ params: { ...(page && { page }) } });
	}

	generateSectionsParams(): void {
		const {
			vacancy_analysis_type,
			vacancy_analysis_year,
			jobsByCountriesAndCitiesFilter,
			jobs_by_country_year,
			jobs_by_country_from,
			jobs_by_country_to,
			jobs_by_country_status,
			time_frame,
			year,
			custom_from,
			custom_to,
			hiring_status_stage_template,
			hiring_status_employer,
			last_stage_status_employer,
			funnel_analytics_stage_template,
			last_stage_status_template,
		} = this.formGroup.getRawValue();
		const customFrom = yearMonthDay(custom_from);
		const customTo = yearMonthDay(custom_to);
		const jobsByCountryFrom = yearMonthDay(jobs_by_country_from);
		const jobsByCountryTo = yearMonthDay(jobs_by_country_to);

		this.sectionsParams = {
			jobsVsApplicationsParams: {
				time_frame: time_frame || 'all_time',
				...(['yearly', 'quarterly'].some(type => type === time_frame) && { year }),
				...(time_frame === 'custom' && {
					...(customFrom && { custom_from: customFrom }),
					...(customTo && { custom_to: customTo }),
				}),
			},
			jobsByCountriesAndCities: {
				...(jobsByCountriesAndCitiesFilter === 'yearly' && jobs_by_country_year && { jobs_by_country_year }),
				...(jobsByCountriesAndCitiesFilter === 'custom' &&
					jobsByCountryFrom && { jobs_by_country_from: jobsByCountryFrom }),
				...(jobsByCountriesAndCitiesFilter === 'custom' &&
					jobsByCountryTo && { jobs_by_country_to: jobsByCountryTo }),
				...(jobs_by_country_status && { jobs_by_country_status }),
			},
			vacancyAnalysisParams: {
				vacancy_analysis_type: vacancy_analysis_type || 'country',
				...(vacancy_analysis_year && { vacancy_analysis_year }),
			},
			currentHiringStatusParams: {
				...(hiring_status_stage_template && { hiring_status_stage_template }),
			},
			...(this.isSiteMangerSystem && {
				hiringStatusEmployerParams: {
					...(hiring_status_employer && { hiring_status_employer }),
				},
				lastStageStatusEmployerParams: {
					...(last_stage_status_employer && { last_stage_status_employer }),
				},
			}),
			funnelAnalytics: {
				...(funnel_analytics_stage_template && { funnel_analytics_stage_template }),
			},
			lastStageStatusParams: {
				...(last_stage_status_template && { last_stage_status_template }),
			},
			recruitmentConversions: {
				job_posts: Object.keys(this.selectedJobs),
				recruiters: Object.keys(this.selectedRecruiters),
			},
		};
	}
	openApplicationsModal(stage: any): void {
		this.modal = this.dashboardV2Service.openJobApplicationsModal({
			title: stage?.value?.buckets[0]?.key as string,
			order: stage?.order as number,
		});
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.modal.componentInstance.path = apiPaths.dashboard.exportApplicationsDetailsToExcel;
		this.modal.componentInstance.paramInput = { stage: stage.key as string, searchInput: 'term' };
		this.modal.componentInstance.searchKey = 'term';
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.isWithSortingInput = true;
		this.modal.componentInstance.defaultParams = { ...this.sectionsParams.currentHiringStatusParams };

		this.loadApplications({
			params: { stage: stage.key as string, order: 'desc' },
			withCurrentHiringStatusParams: true,
		});

		this.modal.componentInstance.pageChanged.subscribe(({ page = 1, term = '', order }: FilterPayload) => {
			this.loadApplications({
				params: { stage: stage.key as string, page, term, order },
				withCurrentHiringStatusParams: true,
			});
		});
		this.modal.componentInstance.searchButtonClicked.subscribe(({ term, order }: FilterPayload) => {
			this.loadApplications({
				params: { stage: stage.key as string, page: 1, term, order },
				withCurrentHiringStatusParams: true,
			});
		});
	}

	isShowLevelCheckbox({ isLastItem, index }: { isLastItem: boolean; index: number }): boolean {
		return !!(
			!isLastItem &&
			this.orgStructureLevelSchemas[index]?.answer?.length &&
			!this.orgStructureLevelSchemas[index + 1]?.answer?.length
		);
	}

	openLastStageStatusDetailsModal(statusItem: { bucketKey: string; key: string }): void {
		this.modal = this.dashboardV2Service.openLastStageStatusModal(statusItem?.bucketKey);
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.modal.componentInstance.path = apiPaths.dashboard.exportJobPostsDetailsToExcel;
		this.modal.componentInstance.paramInput = { searchInput: 'term' };
		this.modal.componentInstance.searchKey = 'term';
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.defaultParams = {
			last_stage: statusItem?.key,
			...this.sectionsParams.lastStageStatusParams,
		};

		this.loadLastStage({
			params: { last_stage: statusItem?.key },
		});

		this.modal.componentInstance.pageChanged.subscribe(({ page = 1, term = '' }: FilterPayload) => {
			this.loadLastStage({
				params: { last_stage: statusItem?.key, page, term },
			});
		});
		this.modal.componentInstance.searchButtonClicked.subscribe(({ term }: FilterPayload) => {
			this.loadLastStage({
				params: { last_stage: statusItem?.key, page: 1, term },
			});
		});
	}

	loadLastStage({
		params,
	}: {
		params: {
			page?: number;
			term?: string;
			last_stage?: string;
		};
	}): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getLastStageJobs({
				...objectWithoutNullableDataV2({
					...params,
					...this.sectionsParams.lastStageStatusParams,
				}),
				...this.route.snapshot.queryParams,
			})
			.subscribe(
				(lastStageJobsResponse: LastStageJobsResponse) => {
					if (this.modal) {
						const { totalDocs, limit } = lastStageJobsResponse;
						this.modal.componentInstance.rows = this.dashboardV2Service.mapLastStageDetailsToDashboardColumns(
							lastStageJobsResponse,
						);
						this.paginationService.setPagination(this.paginationService.pagination.page, totalDocs, limit);
						this.modal.componentInstance.pagination = this.paginationService.pagination;
						this.modal.componentInstance.loading = false;
					}
				},
				() => {
					this.modal.componentInstance.loading = false;
				},
			);
	}

	generateJobSourcingChannelsData(jobSourcingData: JobSourcingItem[]): void {
		this.jobSourcingDetails = this.dashboardV2Service.generateJobSourcingItemsToShow(
			jobSourcingData,
			this.socialMediaSettings,
		);
		this.hasJobSourcingData = !this.jobSourcingDetails.length;
	}

	openReferredCandidatesModal(): void {
		this.modal = this.dashboardV2Service.openReferredCandidatesModal();
		this.modal.componentInstance.loading = true;
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.modal.componentInstance.path = apiPaths.dashboard.exportReferredCandidatesToExcel;
		this.modal.componentInstance.toastMessage = 'dashboard.export_referred_candidates_to_excel';
		this.modal.componentInstance.paramInput = { searchInput: 'term' };
		this.modal.componentInstance.searchKey = 'term';
		this.modal.componentInstance.pagination = this.pagination;

		this.loadReferredCandidates({ page: 1 });

		this.modal.componentInstance.pageChanged.subscribe(({ page = 1, term = '' }: FilterPayload) => {
			this.loadReferredCandidates({ page, term });
		});

		this.modal.componentInstance.searchButtonClicked.subscribe(({ term }: FilterPayload) => {
			this.loadReferredCandidates({ page: 1, term });
		});
	}

	loadReferredCandidates({
		page = 1,
		term = '',
	}: {
		page?: number;
		term?: string;
	} = {}): void {
		if (!this.modal) {
			return;
		}

		this.modal.componentInstance.loading = true;

		this.dashboardV2Service
			.getReferredCandidates({
				params: {
					...objectWithoutNullableDataV2({ page, term }),
					...this.route.snapshot.queryParams,
				},
			})
			.subscribe((data: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardV2Service.mapApplicationsToDashboardColumns(data);
					this.pagination.page = page;
					this.pagination.collectionSize = data.hits.total.value;
					this.pagination.pageSize = 10;
					this.modal.componentInstance.pagination = this.pagination;
					this.modal.componentInstance.loading = false;
				}
			});
	}

	recruitmentFunnelStageTemplateChanged(): void {
		if (
			this.userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_FUNNEL] ||
			this.userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_RECRUITMENT_METRICS]
		) {
			this.sectionsFilterApiTemplate({
				sectionKey: 'funnelAnalytics',
				apiPath: apiPaths.dashboard.funnelAnalytics,
				wantedKey: 'funnel_analytics',
			});
		}
		if (this.userPermissions[ADMIN_ROLES.DASHBOARD_VIEW_LENGTH_OF_RECRUITMENT_PROCESS]) {
			this.sectionsFilterApiTemplate({
				sectionKey: 'funnelAnalytics',
				apiPath: apiPaths.dashboard.recruitmentPath,
				wantedKey: 'recruitment_process',
			});
		}
	}

	ngOnDestroy() {
		this.dashboardV2Service.destroyApiCall();
		this.allDataSubscription?.unsubscribe();
	}
}
