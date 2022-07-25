import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { getPaginationInitials } from 'src/app/shared/constants';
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
import { FiltersSchemaService } from 'src/app/modules/job-seeker/jobs/all-jobs/filters-schema.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOB_STATUS } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-job-post-item-wrapper',
	templateUrl: './job-post-item-wrapper.component.html',
	styleUrls: ['./job-post-item-wrapper.component.scss'],
})
export class JobPostItemWrapperComponent implements OnInit, OnDestroy {
	@Input() type = '';
	@Input() events: Observable<void> | undefined;
	@Input() statusList!: Status[];
	@Input() userOrgStructures: OrgStructure[] = [];
	@Input() websiteSettings!: WebsiteSettings;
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
	params = {};
	filters: any;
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

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
		private jobSeekerJobsService: JobSeekerJobsService,
		private processFilterService: ProcessFiltersService,
		private filterService: FiltersSchemaService,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('posts', this.postsFormGroup);
		if (this.type === 'job_requisitions') {
			this.checkPermissions();
		}
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.filterFormSubmitted({}, true);
			this.initUserOrgStructuresDropdown();
		});
		if (this.events !== undefined) {
			this.reloadSubscription = this.events.subscribe(() => this.loadPosts());
		}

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
		this.resetSections();
	}

	queryParamsChanged(): void {
		this.loadPosts();
	}

	loadPosts(isOnLoad = false): void {
		if (this.selectedOrgStructId !== '') {
			this.params = {
				...this.params,
				org_structures: this.selectedOrgStructId,
			};
		}
		if (this.type === 'budgeted_vacancies') {
			this.params = {
				...this.params,
				planned: true,
			};
		} else if (!this.received) {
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
		this.params = {
			...this.params,
			...this.activatedRoute?.snapshot?.queryParams,
		};
		this.jobSeekerJobsService
			.getPublicJobsList({ ...this.params, page: this.pagination.page, sort: 'created_at:-1' })
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({ data, page: this.pagination.page });
				this.filters = response.filters;
				this.jobPostList = response.responseData;
				if (this.selectAllJobs) {
					this.setAllSelected();
				}
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
				this.fillFilterSections(isOnLoad);
				scrollTo();
			});
	}

	setAllSelected(): void {
		// set all jobs with status Request pending as selected by default if use click on select all pages
		this.jobPostList?.docs
			?.filter((job: JobPost) => job.latest_status.status.name === JOB_STATUS.REQUESTED_PENDING)
			.map((job: JobPost) => (job.jobSelected = true));
	}

	fillFilterSections(isOnLoad = false): void {
		if (this.filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.filtersForm.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);

			const orgStruct = this.getSelectedOrgStructure();
			const sections: any = [];
			orgStruct?.levels?.forEach((level: any) => {
				const section = {
					type: 'accordion',
					hideSearchBar: true,
					key: level._id + '_units',
					title: level.name,
					children: [],
					aggregateTitle: 'units',
				};
				const filterdUnits = level.units.filter(
					(filterUnit: any) =>
						this.filters.units.findIndex((levelUnit: any) => levelUnit._id === filterUnit._id) > -1,
				);
				filterdUnits.forEach((unit: any) => {
					(section.children as Array<any>).push({
						name: `${unit.name} (${
							this.filters?.units?.find((filterUnit: any) => filterUnit._id === unit._id)?.count
						})`,
						id: unit._id,
					});
				});
				sections.push(section);
			});
			this.filterSections = this.filterSections
				.filter((filterSection: any) => !filterSection.key.includes('_units'))
				.concat(sections);

			// patch pre selected values
			this.processFilterService.patchPreviousFilters(this.filtersForm, preFilters, this.filterSections, isOnLoad);
		}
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

	resetSections(): void {
		this.filterSections = [];
		this.statuses = [];
		const statusSection = {
			type: 'accordion',
			key: 'status',
			hideSearchBar: true,
			title: this.translate.instant('man_power_plan.status'),
			isStatus: true,
			children: [],
		};
		// TODO:: to check later if needed
		// for (const status of this.statusList) {
		// 	if (status.name.includes('Requested')) {
		// 		(statusSection.children as Array<any>).push({ name: status.name, id: this.type + status._id });
		// 		this.statuses.push({ name: status.name, id: this.type + status._id });
		// 	}
		// }
		this.filterSections.push(statusSection);
		this.filterSections = this.filterSections.slice();
	}

	orgStructureChange(event: any): void {
		this.params = [];
		if (event.id === undefined) {
			this.selectedOrgStructId = '';
			this.loadPosts();
			this.resetSections();
			return;
		}
		this.selectedOrgStructId = event.id;
		this.loadPosts();
		this.resetSections();
	}

	filterFormSubmitted(event: any, isOnLoad = false): void {
		event = event.formGroupValue ? event.formGroupValue : event;
		this.params = [];
		const filterSchema = [
			{
				name: 'availability_status',
				control: event?.status,
			},
			{
				name: 'term',
				control: event?.query,
				single: true,
			},
		];
		this.getSelectedOrgStructure()?.levels?.forEach((level: any) =>
			filterSchema.push({
				name: 'units',
				control: event[level._id + '_units'],
			}),
		);
		this.params = this.processFilterService.processFilters(filterSchema, isOnLoad);
		this.loadPosts(isOnLoad);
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
