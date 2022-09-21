import { Component, Input, OnInit, Output, EventEmitter, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subscription } from 'rxjs';
import { EditJobPostEvent } from '@shared/models/job-post-item.model';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOB_STATUS } from '@shared/constants/jobs';
import { getPaginationInitials } from '@shared/constants/general';
import { jobsRequestionsSchema } from '../../../schemas/jobs-requestions-schema';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicFiltersV2Service } from '../../../../search/services/dynamic-filters-v2.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-jobs-requestions-v2',
	templateUrl: './jobs-requestions-v2.component.html',
	styleUrls: ['./jobs-requestions-v2.component.scss'],
})
export class JobsRequestionsV2Component implements OnInit, OnDestroy {
	@Input() events: Observable<void> | undefined;
	@Input() statusList!: Status[];
	@Input() userOrgStructures: OrgStructure[] = [];
	//@Input() websiteSettings!: WebsiteSettings;
	websiteSettings!: WebsiteSettings;
	@Output() addBudgetedVacanciesClicked = new EventEmitter<any>();
	@Output() editJobPostItem: EventEmitter<EditJobPostEvent> = new EventEmitter();
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();

	private reloadSubscription: Subscription | undefined;
	jobPostList: any = {};
	pagination: Pagination = getPaginationInitials();
	form: FormGroup = new FormGroup({});
	filtersForm: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	filterSections: any[] = [];
	statuses: any[] = [];
	received = false;
	filters: any;
	params = {};
	selectedJobs: string[] = [];
	selectAllJobs = false;
	jobRequisitionType = new Dropdown({
		key: 'jobRequisitionType',
		label: 'requisition_type',
		config: { translationsPrefix: 'man_power_plan' },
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
	jobsRequestionsSchema = jobsRequestionsSchema;
	type = 'job_requisitions';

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
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('posts', this.postsFormGroup);
		this.checkPermissions();
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.initUserOrgStructuresDropdown();
		});
		this.activatedRoute.queryParams.subscribe(p => {
			this.activatedRoute.snapshot.queryParams = p;
			this.loadPosts();
		});
		if (this.events !== undefined) {
			this.reloadSubscription = this.events.subscribe(() => this.loadPosts());
		}
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});

		this.initRoles();
	}

	checkPermissions(): void {
		if (
			!this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
		) {
			Promise.resolve().then(() => {
				this.form.controls.jobRequisitionType.setValue('received');
			});
			this.form.controls.jobRequisitionType.disable();
			this.received = true;
		} else {
			Promise.resolve().then(() => {
				this.form.controls.jobRequisitionType.setValue('sent');
			});
			this.received = false;
		}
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
		//this.resetSections();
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
		if (params?.term) {
			this.pagination.page = 1;
		}
		this.jobSeekerJobsService
			.getPublicJobsList({ ...this.params, page: this.pagination.page, sort: 'created_at:-1' })
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({ data, page: this.pagination.page });
				this.searchData = JSON.parse(JSON.stringify(data));
				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);
				this.jobPostList = response.responseData;
				if (this.selectAllJobs) {
					this.setAllSelected();
				}
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
			});
	}

	setAllSelected(): void {
		// set all jobs with status Request pending as selected by default if use click on select all pages
		this.jobPostList?.docs
			?.filter((job: JobPost) => job.latest_status.status.name === JOB_STATUS.REQUESTED_PENDING)
			.map((job: JobPost) => (job.jobSelected = true));
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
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
			//this.resetSections();
			return;
		}
		this.selectedOrgStructId = event.id;
		this.loadPosts();
		//this.resetSections();
	}

	resetFormData(): void {
		this.processFilterService.resetURLExceptActiveTab();
		this.params = [];
		this.filtersForm.reset();
		this.pagination.page = 1;
		this.selectAllJobs = false;
	}

	jobRequisitionTypeChange(event: any): void {
		this.params = [];
		this.received = false;
		if (event.id === 'sent') {
			this.loadPosts();
		}
		if (event.id === 'received') {
			this.received = true;
			// get received jobs
			this.loadPosts();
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

	ngOnDestroy(): void {
		if (this.events !== undefined && this.reloadSubscription !== undefined) {
			this.reloadSubscription.unsubscribe();
		}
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
