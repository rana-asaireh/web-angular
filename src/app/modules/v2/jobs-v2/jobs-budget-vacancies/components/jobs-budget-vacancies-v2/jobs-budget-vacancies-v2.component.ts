import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { ElasticResponse } from '@shared/models/elastic.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { jobsBudgetVacanciesSchema } from 'src/app/modules/v2/search/schemas/jobs-budget-vacancies-schema';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { isNotNullable } from '@shared/utilities/object';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { JobActionsComponent } from '@v2/jobs-v2/job-actions/job-actions.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Option } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-jobs-budget-vacancies-v2',
	templateUrl: './jobs-budget-vacancies-v2.component.html',
	styleUrls: ['./jobs-budget-vacancies-v2.component.scss'],
})
export class JobsBudgetVacanciesV2Component implements OnInit, OnDestroy {
	isDetailsOpen = false;
	userOrgStructures: OrgStructure[] = [];
	websiteSettings!: WebsiteSettings;
	jobPostList: any;
	form: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	currentOrgStructureOption: Option | undefined;
	received = false;
	params: any = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	canSuggest = false;
	canSeeVacancyDropDown = false;
	casAssignRecruiterJobsCount = 0;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	budgetVacanciesSchema = [...jobsBudgetVacanciesSchema];
	type = JOBS_TABS.BUDGETED_VACANCIES;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	canvasSchema = { title: 'man_power_plan.details' };
	selectedJobPost!: JobPost;
	CURRENT_PAGE = 1;
	isOrgStructureLastPage = false;
	currentUserLanguage = '';
	jobType: DynamicInput = {
		key: 'jobType',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		answer: ['planned'],
		label: 'vacancy_type',
		options: [
			{ _id: 'planned', option: 'planned' },
			{ _id: 'suggested', option: 'suggested' },
		],
		config: {
			translationsPrefix: 'man_power_plan',
		},
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private modalService: NgbModal,
		private jobPostListService: JobPostListService,
		private route: ActivatedRoute,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	getWebsiteSettings(): void {
		let subscribtionGotData = false;
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
			this.initRoles();
			// To not call listener twice.
			if (Object.keys(data).length && !subscribtionGotData) {
				subscribtionGotData = true;
				this.queryParamsListener();
			}
		});
	}

	queryParamsListener(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.selectedOrgStructId = this.activatedRoute.snapshot.queryParams?.org;
			if (this.activatedRoute.snapshot.queryParams?.suggested) {
				this.jobType.answer = ['suggested'];
			}
			this.form.controls?.orgStructDropdown?.setValue(this.selectedOrgStructId || null);
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadOrganizationStructures();
			this.loadPosts();
		});
	}

	loadOrganizationStructures(page = 1, keepOldValues = false): void {
		if (!this.isOrgStructureLastPage) {
			this.orgStructureService.getCurrentUserOrgStructures({ page }).subscribe(data => {
				if (keepOldValues) {
					data.docs.forEach(field => {
						this.userOrgStructures?.push(field);
					});
				} else {
					this.userOrgStructures = data.docs;
				}
				if (data?.hasNextPage) {
					this.CURRENT_PAGE = data?.nextPage;
				} else {
					this.isOrgStructureLastPage = true;
				}
				if (
					this.selectedOrgStructId &&
					!this.userOrgStructures.some(orgStructure => {
						return orgStructure._id === this.selectedOrgStructId;
					})
				) {
					this.orgStructureService.getItem(this.selectedOrgStructId).subscribe(
						orgStructure => {
							this.currentOrgStructureOption = {
								id: -1,
								key: orgStructure._id,
								value: orgStructure.name,
							};
							this.initUserOrgStructuresDropdown();
						},
						() => {
							this.initUserOrgStructuresDropdown();
						},
					);
				} else {
					this.initUserOrgStructuresDropdown();
				}
			});
		}
	}

	jobTypeChanged(event: any): void {
		const queryParams = { ...this.route.snapshot.queryParams };
		event.event.id === 'suggested'
			? (delete queryParams?.planned, (queryParams.suggested = true))
			: (delete queryParams?.suggested, (queryParams.planned = true));
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams,
			skipLocationChange: false,
			replaceUrl: false,
		});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadPosts();
		}
	}

	initRoles(): void {
		this.canCreate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CREATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.canSuggest =
			this.websiteSettings.hiring_manager_suggesting_job &&
			(this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
				this.currentUserService.isSuperAdmin());

		this.canSeeVacancyDropDown =
			this.websiteSettings.hiring_manager_suggesting_job &&
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);
	}

	initUserOrgStructuresDropdown(): void {
		this.orgStructDropdown = new Dropdown({
			key: JOB_POST_GENERAL.ORG_STRUCT_DROPDOWN,
			label: 'man_power_plan.org_structure',
			options: this.userOrgStructures.map((value: any, index: any) => {
				return {
					id: index,
					key: value._id,
					value: value.name,
				};
			}),
			value: this.selectedOrgStructId || null,
			config: { hideTopLabel: true, currentOption: this.currentOrgStructureOption },
		});
		this.form.addControl(
			JOB_POST_GENERAL.ORG_STRUCT_DROPDOWN,
			this.inputsGenerator.generateFormControl(this.orgStructDropdown),
		);
		this.form.controls?.orgStructDropdown.setValue(this.selectedOrgStructId || null);
		this.ref.detectChanges();
	}

	loadPosts(): void {
		this.params = {
			...(isNotNullable(this.selectedOrgStructId) && { org_structure: this.selectedOrgStructId }),
			...this.activatedRoute?.snapshot?.queryParams,
			planned: true,
		};
		if (
			this.params?.suggested &&
			this.websiteSettings?.hiring_manager_suggesting_job &&
			(this.activatedRoute.snapshot.url?.[0]?.path === 'budget-vacancies' ||
				!this.activatedRoute.snapshot?.url?.[0]?.path)
		) {
			delete this.params?.planned;
		} else {
			delete this.params?.suggested;
		}
		this.jobSeekerJobsService
			.getPublicJobsList({
				...this.params,
				page: this.paginationService.pagination.page,
				sort: JOB_POST_GENERAL.CREATED_AT,
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.jobPostList = this.filtersV2Service.formatElasticHits(data.hits);
				if (this.selectAllJobs) {
					this.setAllSelected();
				}
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				if (this.activatedRoute.snapshot.queryParams?.scrollTop) {
					scrollTo();
					this.filtersV2Service.deleteQueryParamWithRemoveFromBrowserHistory('scrollTop');
				}
			});
	}

	setAllSelected(): void {
		// set all jobs with status Request pending as selected by default if use click on select all pages
		this.jobPostList?.docs
			?.filter((job: JobPost) => job.latest_status.status.name === JOB_STATUS.REQUESTED_PENDING)
			.map((job: JobPost) => (job.jobSelected = true));
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	orgStructureChange(event: any): void {
		this.params = [];
		if (event.id === undefined) {
			this.selectedOrgStructId = '';
		} else {
			this.selectedOrgStructId = event.id;
		}
		this.filtersV2Service.submitSearch({ key: 'org', value: this.selectedOrgStructId });
	}

	resetFormData(): void {
		this.params = [];
		this.paginationService.pagination.page = 1;
		this.selectAllJobs = false;
	}

	addBudgetedVacancies(): void {
		this.router.navigate(['admin/man-power-plan/add-vacancy']);
	}

	suggestJob(): void {
		this.router.navigate(['admin/man-power-plan/suggest-vacancy']);
	}

	openJobPostSubmit(id: string, requestJob: boolean = false): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', id], {
			queryParams: { requestJob: String(!!requestJob) },
		});
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.header = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.jobPostListService.deleteJobPost(jobPostId).subscribe(() => {
					this.toastService.show(this.translate.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
					});
					this.loadPosts();
				});
			},
			() => {},
		);
	}

	jobPostUpdated(): void {
		this.loadPosts();
	}

	jobPostSelectionUpdated(id: string): void {
		if (this.selectAllJobs) {
			// if select all, we add prefix for id to indicate that this IDS is excluded from the selections.
			id = 'EX-' + id;
		}
		const index = this.selectedJobs.indexOf(id);
		if (index === -1) {
			this.selectedJobs.push(id);
		} else {
			this.selectedJobs.splice(index, 1);
		}
		// to force onchange in selection component, we need to change ref
		this.selectedJobs = [...this.selectedJobs];
	}

	onSelectAllPages(): void {
		this.selectAllJobs = !this.selectAllJobs;
		this.selectedJobs = [];
		this.setAllSelected();
	}

	onSelectFirstPage(event: boolean): void {
		this.selectAllJobs = false;
		this.casAssignRecruiterJobsCount = 0;
		this.selectedJobs = [];
		this.jobPostList.docs.forEach((job: JobPost) => {
			if (event && job.latest_status.status.name === JOB_STATUS.REQUESTED_PENDING) {
				if (job.basic_details.org_structure_units.some(unit => unit.can_assign_recruiter)) {
					this.casAssignRecruiterJobsCount++;
				}
				job.jobSelected = event;
				this.selectedJobs.push(job._id);
			} else {
				job.jobSelected = false;
			}
		});
		if (!event) {
			this.selectedJobs = [];
		}
	}
	openModal(jobPost: JobPostGETModel): void {
		const modal = this.modalService.open(JobActionsComponent);
		modal.componentInstance.type = this.type;
		modal.componentInstance.received = this.received;
		modal.componentInstance.jobPost = jobPost;
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.result.then((result: { action: string; jobPost: JobPost; requestJob: boolean }) => {
			if (result.action === 'update') {
				this.jobPostUpdated();
			} else if (result.action === 'editJob') {
				this.openJobPostSubmit(result.jobPost._id, result.requestJob);
			} else if (result?.action === 'openModal' && result.jobPost) {
				this.openDetails(result.jobPost);
			}
		});
	}

	openDetails(jobPost: JobPost): void {
		this.selectedJobPost = jobPost;
		this.isDetailsOpen = true;
	}

	ngOnDestroy(): void {
		this.isOrgStructureLastPage = false;
	}
}
