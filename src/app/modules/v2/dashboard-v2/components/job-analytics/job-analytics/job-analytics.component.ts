import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { getDashboardSchema } from '@v2/search/schemas/dashboard-schema';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';
import { DashboardV2Service } from '@v2/dashboard-v2/dashboard-v2.service';
import { apiPaths } from '@shared/api-paths';
import { DASHBOARD_JOB_STATUS } from '@shared/constants/jobs';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { ElasticResponse } from '@shared/models/elastic.model';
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
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
// import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
// import { Unit } from '@shared/models/org-structure';
import { CitiesList } from '@shared/models/countries-and-cities.model';

@Component({
	selector: 'hyr-job-analytics',
	templateUrl: './job-analytics.component.html',
	styleUrls: ['./job-analytics.component.scss'],
})
export class JobAnalyticsComponent implements OnInit {
	allData: any;
	currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	STAGE_ORDER = STAGE_ORDER;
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
	dropdownYears = [
		'vacancyAnalysisYear',
		'applicationStatsYearFilter',
		'jobsByCountriesAndCitiesYearFilter',
		'jobsByCountryTo',
	];
	dropdownStageTemplates = ['recruitmentFunnelStageTemplate', 'hiringStatusStageTemplate'];
	selectedRecruiters: { [key: string]: SelectedFilterTag } = {};
	selectedJobs: { [key: string]: SelectedFilterTag } = {};
	selectedRecruitersTags: SelectedFilterTag[] = [];
	selectedJobsTags: SelectedFilterTag[] = [];
	websiteSettings!: WebsiteSettings;
	formGroup = new FormGroup({});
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
		answer: ['2023'],
	};
	applicationStatsFilter: DynamicInput = {
		key: 'time_frame',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		label: '',
		config: {
			hideTopLabel: true,
			isNgbRadio: true,
			values: [
				{ value: 'all_time', label: 'dashboard.all_time' },
				{ value: 'yearly', label: 'dashboard.yearly' },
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
		answer: ['2023'],
	};
	jobsByCountriesAndCitiesYearFilter: DynamicInput = {
		key: 'jobs_by_country_from',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		placeholder: 'from',
		config: {
			hideTopLabel: true,
			canClearAll: false,
			isSearchable: false,
		},
		answer: ['2023'],
	};

	jobsByCountryTo: DynamicInput = {
		key: 'jobs_by_country_from',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		placeholder: 'to',
		config: {
			hideTopLabel: true,
			canClearAll: false,
			isSearchable: false,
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
				{ value: 'yearly', label: 'dashboard.yearly' },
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
		},
	};
	recruitmentJobs: DynamicInput = {
		key: 'sort',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'dashboard.job',
		config: {
			classes: 'h-md',
		},
	};
	recruitmentFunnelStageTemplate: DynamicInput = {
		key: 'stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: '',
		config: {
			hideTopLabel: true,
			classes: 'h-md',
		},
	};
	hiringStatusStageTemplate: DynamicInput = {
		key: 'stage_template',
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
	cityOptions: Option[] = [];
	orgStructure: any | undefined;
	orgStructureLevelSchemas: DynamicInput[] = [];
	isHiringManager = false;
	dashboardShowMyJobs = false;
	showMyJobsPermission = false;
	// previousOrgStructureId = '';

	constructor(
		private router: Router,
		private dashboardV2Service: DashboardV2Service,
		private currentUserService: CurrentUserService,
		public route: ActivatedRoute,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private countriesAndCitiesService: CountriesAndCitiesService, // private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe((websiteSetting: WebsiteSettings) => {
			this.websiteSettings = websiteSetting;
		});
		this.showMyJobsPermission = this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS);
		this.dashboardShowMyJobs = this.currentUserService.hasPermission(ADMIN_ROLES.DASHBOARD_SHOW_MY_JOBS);
		this.isHiringManager = this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER);
		this.getDashboardSchema();
		this.route.queryParamMap.subscribe(() => {
			const params = this.route.snapshot.queryParams;
			this.dashboardV2Service.prepareApi.call(params);
			const countryId = params?.country;
			// const orgStructureId = params?.org_structure;
			this.getCityOptions({ countryId });
			// this.getOrgStructure({ orgStructureId });
		});
		this.dashboardV2Service.allDataObservable$.subscribe(data => {
			this.allData = data;
			this.dropdownYears.forEach(dropdownYear => {
				if (this.allData?.years_dropdown && !this[dropdownYear]?.options?.length) {
					this[dropdownYear].options = this.allData?.years_dropdown?.map((item: any) => {
						return {
							_id: item,
							option: item,
						};
					});
					this[dropdownYear] = { ...this[dropdownYear] };
				}
			});

			this.jobsByCountriesAndCitiesStatus.options = this.allData?.job_status?.map((item: any) => {
				return {
					_id: item?._id,
					option: item?.translations?.[this.currentLang].name,
				};
			});
			this.jobsByCountriesAndCitiesStatus = { ...this.jobsByCountriesAndCitiesStatus };

			this.recruitmentJobs.options = this.allData?.public_job_post?.hits?.hits?.map((hit: any) => {
				return {
					_id: hit._id,
					option: hit._source.basic_details?.title,
				};
			});
			this.recruitmentJobs = { ...this.recruitmentJobs };
			this.recruitmentRecruiter.options = this.allData?.recruiters_list?.docs?.map((recruiter: any) => {
				return {
					_id: recruiter._id,
					option: recruiter.full_name,
				};
			});
			this.recruitmentRecruiter = { ...this.recruitmentRecruiter };

			this.dropdownStageTemplates.forEach(stageTemplateInput => {
				this[stageTemplateInput].options = this.allData?.template_list?.docs?.map((stages: any) => {
					return {
						_id: stages?._id,
						option: stages?.translations?.[this.currentLang]?.name,
					};
				});
				this[stageTemplateInput] = { ...this[stageTemplateInput] };
			});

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

			this.percentagesGender = this.dashboardV2Service.formatGenderPayload(
				this.allData?.percentages?.applications?.gender?.buckets,
			);

			this.allData.common_keywords = this.allData?.search?.common_keywords?.docs?.map((item: any) => {
				return { name: item._id, percentage: (item.count / this.allData.search.total_searches).toFixed(2) };
			});
		});
	}

	getDashboardSchema(): void {
		this.dashboardSchema = getDashboardSchema({
			isByUserDisabled:
				this.isHiringManager &&
				!this.currentUserService.isSuperAdmin() &&
				!this.dashboardShowMyJobs &&
				!this.showMyJobsPermission,
			isOrgStructureDisabled: !this.dashboardShowMyJobs && !this.isHiringManager && !this.showMyJobsPermission,
		});
	}

	editDashboardSchema({ isEditCity = true }: { isEditCity?: boolean }): void {
		if (isEditCity) {
			this.dashboardSchema[4].filter_inputs[0] = {
				...this.dashboardSchema[4].filter_inputs[0],
				options: [...this.cityOptions],
			};
			return;
		}

		// if (this.orgStructureLevelSchemas.length) {
		// 	this.orgStructureLevelSchemas.forEach((item, index) => {
		// 		this.dashboardSchema[3].filter_inputs[index] = {
		// 			...this.dashboardSchema[3].filter_inputs[0],
		// 			label: item.label,
		// 			options: item.options,
		// 		};
		// 	});
		// } else {
		// 	this.dashboardSchema[3].filter_inputs.forEach((_, index) => {
		// 		this.dashboardSchema[3].filter_inputs[index] = {
		// 			...this.dashboardSchema[3].filter_inputs[index],
		// 			label: '',
		// 			options: [],
		// 		};
		// 	});
		// }
	}

	generateCityOptions({ citiesList }: { citiesList: CitiesList }): void {
		this.cityOptions =
			citiesList?.docs?.map((city: any) => {
				return {
					_id: city._id,
					option: city?.translations?.[this.currentLang]?.job_post || city.job_post,
					label: city?.translations?.[this.currentLang]?.job_post || city.job_post,
				};
			}) || [];
	}

	// generateOrgStructuresLevels(): void {
	// 	const filter_inputs: DynamicInput[] = [];
	// 	this.orgStructure.levels.forEach((level: any) => {
	// 		const schema: DynamicInput = {
	// 			config: { hideTopLabel: true, isFilterField: true },
	// 			key: 'org_structure_units',
	// 			label: level.name,
	// 			searchable: true,
	// 			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
	// 			answer: [],
	// 			schemaConfig: {
	// 				noTranslationsPrefix: true,
	// 				isMultipleWithSamekeys: true,
	// 			},
	// 			options: level.units.map((unit: Unit) => {
	// 				return {
	// 					_id: unit._id,
	// 					option: unit.name || '',
	// 					label: unit.name || '',
	// 				};
	// 			}),
	// 		};

	// 		filter_inputs.push(schema);
	// 	});
	// 	this.orgStructureLevelSchemas = filter_inputs;
	// }

	getCityOptions({ countryId }: { countryId: string }): void {
		if (!countryId && !this.cityOptions.length) {
			return;
		}
		if (!countryId) {
			this.cityOptions = [];
			this.editDashboardSchema({});
			return;
		}
		this.countriesAndCitiesService.getCitiesList(countryId, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST).subscribe(
			citiesList => {
				this.generateCityOptions({ citiesList });
				this.editDashboardSchema({});
			},
			() => {
				this.cityOptions = [];
			},
		);
	}

	// getOrgStructure({ orgStructureId }: { orgStructureId: string }): void {
	// 	if (
	// 		(!orgStructureId && !this.orgStructureLevelSchemas.length) ||
	// 		this.previousOrgStructureId === orgStructureId
	// 	) {
	// 		return;
	// 	}
	// 	if (!orgStructureId) {
	// 		this.orgStructureLevelSchemas = [];
	// 		this.editDashboardSchema({ isEditCity: false });
	// 		return;
	// 	}
	// 	this.previousOrgStructureId = orgStructureId;
	// 	this.orgStructureService.getItem(orgStructureId).subscribe(
	// 		orgStructure => {
	// 			this.orgStructure = orgStructure;
	// 			this.generateOrgStructuresLevels();
	// 			this.editDashboardSchema({ isEditCity: false });
	// 		},
	// 		() => {
	// 			this.orgStructureLevelSchemas = [];
	// 		},
	// 	);
	// }

	sectionsFilterApiTemplate(data: {
		inputs: DynamicInput[];
		$event: any;
		apiPath: string;
		wantedKey?: string;
	}): void {
		let paramObject = {};
		data.inputs.forEach((input: DynamicInput) => {
			const isDate = input.type === INPUT_BUILDER_TYPES.DATE;
			const value = isDate
				? yearMonthDay(this.formGroup?.value?.[input.key] || input.answer?.[0])
				: this.formGroup?.value?.[input.key] || input.answer?.[0];
			if (isNotNullable(value)) {
				paramObject[input.key] = value;
			}
		});
		if (!(data.$event.event.value || data.$event.event.id || yearMonthDay(data.$event.event.date))) {
			delete paramObject[data.$event.input.key];
		} else {
			paramObject = {
				...paramObject,
				[data.$event.input.key]:
					data.$event.event.value || data.$event.event.id || yearMonthDay(data.$event.event.date),
			};
		}
		this.dashboardV2Service.templateApi(data.apiPath, paramObject, data.wantedKey);
	}

	showComponentTemplate(data: { dependentInput: DynamicInput; equalValueToHide: string[] }): boolean {
		return data.equalValueToHide.includes(this.formGroup?.value?.[data.dependentInput.key]);
	}

	redirectTo(path: string): void {
		this.router.navigateByUrl('/admin/dashboard/' + path);
	}

	openDashboardModal(status: string): void {
		if (status === DASHBOARD_JOB_STATUS.TRANSFER) {
			this.modal = this.dashboardV2Service.openJobApplicationsModal(status);
			this.initApplications();
			return;
		}
		this.modal = this.dashboardV2Service.openJobDetailsModal(status);
		this.initJobDetails(status);
	}

	initApplications(): void {
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.path = apiPaths.dashboard.exportApplicationsDetailsToExcel;
		this.modal.componentInstance.paramInput = { internal: true, searchInput: 'email' };
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.loadApplications({ internal: true });
		this.modal.componentInstance.pageChanged.subscribe((event: [number, string]) => {
			this.loadApplications({ page: event?.[0] || 1, email: event?.[1] || '', internal: true });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadApplications({ page: 1, email: search, internal: true });
		});
	}

	loadApplications(params: { stage?: string; page?: number; email?: string; internal: boolean }): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getApplicationsDetails({ ...objectWithoutNullableDataV2(params), ...this.route.snapshot.queryParams })
			.subscribe((data: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardV2Service.mapApplicationsToDashboardColumns(data);
					this.modal.componentInstance.loading = false;
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.hits.total.value;
					this.pagination.pageSize = 10;
				}
			});
	}

	initJobDetails(status: string): void {
		this.modal.componentInstance.pagination = this.pagination;
		this.modal.componentInstance.path = apiPaths.dashboard.exportJobPostDetailsToExcel.replace('{status}', status);
		this.modal.componentInstance.paramInput = { searchInput: 'name' };
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.loadJobsDetails(status);
		this.modal.componentInstance.pageChanged.subscribe((event: [number, string]) => {
			const [page, name] = event;
			this.loadJobsDetails(status, { page, name });
		});
		this.modal.componentInstance.searchChanged.subscribe((search: string) => {
			this.loadJobsDetails(status, { page: 1, name: search });
		});
	}

	loadJobsDetails(status: string, params: { page?: number; name?: string } = {}): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getJobsDetails(status, { ...objectWithoutNullableDataV2(params), ...this.route.snapshot.queryParams })
			.subscribe((elastic: ElasticResponse) => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardV2Service.mapJobsDetailsToDashboardColumns(
						elastic,
					);

					this.pagination.page = params?.page || 1;
					this.pagination.collectionSize = elastic?.hits?.total?.value;
					this.pagination.pageSize = 10;
				}
			});
		this.modal.componentInstance.loading = false;
	}

	openRjectedOffersModal(): void {
		this.modal = this.dashboardV2Service.openRejectedOffersModal();
		this.modal.componentInstance.dashboardFilterQueryString = this.route.snapshot.queryParams;
		this.modal.componentInstance.isShowSearchInput = false;
		this.loadRejectedOffers({ page: 1 });
		this.modal.componentInstance.searchButtonClicked.subscribe(
			({
				job_title,
				rejection_date_from,
				rejection_date_to,
				page,
				active,
			}: {
				job_title: string;
				rejection_date_from: { [key in string]: number };
				rejection_date_to: { [key in string]: number };
				page: number;
				active: boolean;
			}) => {
				const params = {
					job_title,
					page,
					active,
					...(rejection_date_from?.day && {
						rejection_date_from: yearMonthDay(rejection_date_from),
					}),
					...(rejection_date_to?.day && { rejection_date_to: yearMonthDay(rejection_date_to) }),
				};
				this.loadRejectedOffers(objectWithoutNullableDataV2(params));
			},
		);
	}

	loadRejectedOffers(params: { page?: number; job_title?: string }): void {
		this.modal.componentInstance.loading = true;
		this.dashboardV2Service
			.getRejectedOffersData({ params, ...this.route.snapshot.queryParams })
			.subscribe(data => {
				if (this.modal) {
					this.modal.componentInstance.rows = this.dashboardV2Service.mapRejectedOffersToDashboardColumns(
						data,
					);
					this.modal.componentInstance.loading = false;
					this.pagination.page = params.page || 1;
					this.pagination.collectionSize = data.totalDocs;
					this.pagination.pageSize = 10;
				}
			});
		this.modal.componentInstance.loading = false;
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

	submitExportRequest(stageTemplates?: string[]): void {
		let params = this.route.snapshot.queryParams;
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
			{ job_posts: Object.keys(this.selectedJobs), recruiters: Object.keys(this.selectedRecruiters), limit: '3' },
			'recruitment_conversions',
		);
	}

	resetSearch(): void {
		this.cityOptions = [];
		this.orgStructureLevelSchemas = [];
		this.editDashboardSchema({});
		this.editDashboardSchema({ isEditCity: false });
	}
}
