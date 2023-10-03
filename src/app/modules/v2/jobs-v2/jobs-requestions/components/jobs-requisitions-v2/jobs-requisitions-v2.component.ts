import { Component, OnInit, ChangeDetectorRef, OnDestroy, ViewChild } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { jobsRequisitionsSchema } from '@v2/search/schemas/jobs-requisitions-schema';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { isNotNullable } from '@shared/utilities/object';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { JobActionsComponent } from '@v2/jobs-v2/job-actions/job-actions.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Option } from '@shared/components/form-inputs/input-base';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';
@Component({
	selector: 'hyr-jobs-requisitions-v2',
	templateUrl: './jobs-requisitions-v2.component.html',
	styleUrls: ['./jobs-requisitions-v2.component.scss'],
})
export class JobsRequisitionsV2Component implements OnInit, OnDestroy {
	@ViewChild('jobsRequisitionsFilterBuilder') jobsRequisitionsFilterBuilder!: SearchSchemaBuilderComponent;
	isDetailsOpen = false;
	userOrgStructures: OrgStructure[] = [];
	websiteSettings!: WebsiteSettings;
	jobPostList: any;
	form: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	received = false;
	params = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	jobRequisitionType = new Dropdown({
		key: 'jobRequisitionType',
		label: 'requisition_type',
		config: { translationsPrefix: 'man_power_plan', hideTopLabel: true },
		options: [
			{ id: 0, key: 'sent', value: 'sent' },
			{ id: 1, key: 'received', value: 'received' },
		],
	});
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	casAssignRecruiterJobsCount = 0;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsRequestionsSchema = [...jobsRequisitionsSchema];
	type = JOBS_TABS.JOB_REQUISITIONS;
	CURRENT_PAGE = 1;
	isOrgStructureLastPage = false;
	currentOrgStructureOption: Option | undefined;
	queryParams: any;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	canvasSchema = { title: 'man_power_plan.details' };
	selectedJobPost!: JobPost;
	currentUserLanguage = '';
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private orgStructureService: OrgStructureService,
		private modalService: NgbModal,
		private jobPostListService: JobPostListService,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('posts', this.postsFormGroup);
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.queryParams = this.activatedRoute.snapshot.queryParams;
			this.selectedOrgStructId = this.queryParams?.org;
			this.received =
				this.queryParams?.requisitionType === JOB_POST_GENERAL.SENT || !this.queryParams?.requisitionType
					? false
					: true;
			this.form.controls?.jobRequisitionType.setValue(this.queryParams.requisitionType || JOB_POST_GENERAL.SENT);
			this.form.controls?.orgStructDropdown?.setValue(this.selectedOrgStructId || null);

			this.checkPermissions();
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadOrganizationStructures();
			this.loadPosts();
		});
		this.getWebsiteSettings();
		this.initRoles();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	checkPermissions(): void {
		if (
			!this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
		) {
			Promise.resolve().then(() => {
				this.form.controls.jobRequisitionType.setValue(JOB_POST_GENERAL.RECEIVED);
			});
			this.form.controls.jobRequisitionType.disable();
			this.received = true;
		} else {
			Promise.resolve().then(() => {
				this.form.controls.jobRequisitionType.setValue(
					this.queryParams?.requisitionType || JOB_POST_GENERAL.SENT,
				);
			});
			this.received = this.queryParams?.requisitionType === JOB_POST_GENERAL.RECEIVED;
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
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
				// if current organization structure not is not exist in organization structure dropdown option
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

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.jobsRequisitionsFilterBuilder.reset();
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
			requested: true,
		};
		if (!this.received) {
			this.params = {
				...this.params,
				sent: true,
			};
		} else {
			this.params = {
				...this.params,
				received: true,
			};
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
				if (this.queryParams?.scrollTop) {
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

	jobRequisitionTypeChange(event: any): void {
		this.params = [];
		this.received = false;
		this.filtersV2Service.submitSearch({ key: 'requisitionType', value: event.id });
		if (event.id === 'received') {
			this.received = true;
		}
	}

	addBudgetedVacancies(): void {
		this.router.navigate(['admin/man-power-plan/add-vacancy']);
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

	openJobPostSubmit(id: string, requestJob?: boolean): void {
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
	openModal(jobPost: JobPostGETModel): void {
		const modal = this.modalService.open(JobActionsComponent);
		modal.componentInstance.type = this.type;
		modal.componentInstance.received = this.received;
		modal.componentInstance.jobPost = jobPost;
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.result
			.then((result: { action: string; jobPost?: JobPost; requestJob?: boolean }) => {
				if (result?.action === 'update') {
					this.jobPostUpdated();
				} else if (result?.action === 'editJob' && result.jobPost) {
					this.openJobPostSubmit(result.jobPost._id, result.requestJob);
				} else if (result?.action === 'openModal' && result.jobPost) {
					this.openDetails(result.jobPost);
				}
			})
			.catch(_ => {
				{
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
