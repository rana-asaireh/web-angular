import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOB_STATUS } from '@shared/constants/jobs';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { jobsBudgetVacanciesSchema } from 'src/app/modules/v2/search/schemas/jobs-budget-vacancies-schema';
import { SharedV2Service } from 'src/app/modules/v2/search/services/shared-v2.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-jobs-budget-vacancies',
	templateUrl: './jobs-budget-vacancies.component.html',
	styleUrls: ['./jobs-budget-vacancies.component.scss'],
})
export class JobsBudgetVacanciesComponent implements OnInit {
	statusList!: Status[];
	userOrgStructures: OrgStructure[] = [];
	websiteSettings!: WebsiteSettings;
	jobPostList: any = {};
	form: FormGroup = new FormGroup({});
	filtersForm: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	filterSections: any[] = [];
	statuses: any[] = [];
	received = false;
	params = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	casAssignRecruiterJobsCount = 0;
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	budgetVacanciesSchema = jobsBudgetVacanciesSchema;
	type = 'budgeted_vacancies';
	isPageResetToOne = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		private processFilterService: ProcessFiltersService,
		private activatedRoute: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		private modalService: NgbModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		public sharedV2Service: SharedV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.getJobsStatuses();
		this.loadOrganizationStructures();
		this.activatedRoute.queryParams.subscribe(p => {
			this.activatedRoute.snapshot.queryParams = p;
			this.loadPosts();
		});

		this.getWebsiteSettings();
		this.initRoles();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	getJobsStatuses(): void {
		this.jobPostListService.getStatuses().subscribe((data: any) => {
			this.statusList = data;
		});
	}

	loadOrganizationStructures(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(data => {
			this.userOrgStructures = data;
			this.initUserOrgStructuresDropdown();
		});
	}

	reset(event: FormGroup): void {
		this.sharedV2Service.reset(event);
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
			key: 'orgStructDropdown',
			label: 'man_power_plan.org_structure',
			options: this.userOrgStructures.map((value: any, index: any) => {
				return {
					id: index,
					key: value._id,
					value: value.name,
				};
			}),
		});
		this.form.addControl('orgStructDropdown', this.inputsGenerator.generateFormControl(this.orgStructDropdown));
		this.ref.detectChanges();
	}

	loadPosts(): void {
		const params = this.activatedRoute.snapshot.queryParams;
		if (this.selectedOrgStructId !== '') {
			this.params = {
				...params,
				org_structures: this.selectedOrgStructId,
			};
		} else {
			this.params = {
				...params,
			};
		}
		this.jobSeekerJobsService
			.getPublicJobsList({ ...this.params, page: this.sharedV2Service.pagination.page, sort: 'created_at:-1' })
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({
					data,
					page: this.sharedV2Service.pagination.page,
				});
				this.searchData = JSON.parse(JSON.stringify(data));
				this.dynamicFilterService.allAggregations = data?.all_aggregations;
				this.jobPostList = response.responseData;
				if (this.selectAllJobs) {
					this.setAllSelected();
				}
				this.sharedV2Service.setPagination(
					this.sharedV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.sharedV2Service.pagination.pageSize,
				);
			});
	}

	setAllSelected(): void {
		// set all jobs with status Request pending as selected by default if use click on select all pages
		this.jobPostList?.docs
			?.filter((job: JobPost) => job.latest_status.status.name === JOB_STATUS.REQUESTED_PENDING)
			.map((job: JobPost) => (job.jobSelected = true));
	}

	changePage(event: number): void {
		this.sharedV2Service.changePage(event);
		this.loadPosts();
	}

	getSelectedOrgStructure(): any {
		return this.userOrgStructures.find(orgStructure => {
			return orgStructure._id === this.selectedOrgStructId;
		});
	}

	orgStructureChange(event: any): void {
		this.params = [];
		if (event.id === undefined) {
			this.selectedOrgStructId = '';
			this.loadPosts();
			return;
		}
		this.selectedOrgStructId = event.id;
		this.loadPosts();
	}

	resetFormData(): void {
		this.processFilterService.resetURLExceptActiveTab();
		this.params = [];
		this.filtersForm.reset();
		this.sharedV2Service.pagination.page = 1;
		this.selectAllJobs = false;
	}

	addBudgetedVacancies(): void {
		this.router.navigate(['admin/man-power-plan/add-vacancy']);
	}

	openJobPostSubmit(id: string, requestJob?: boolean): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', id], {
			queryParams: { requestJob: String(!!requestJob) },
		});
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent);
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
						delay: TOAST_DEFAULT_DELAY,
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
}
