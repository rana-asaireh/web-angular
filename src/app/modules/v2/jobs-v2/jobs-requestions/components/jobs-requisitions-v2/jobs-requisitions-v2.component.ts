import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EditJobPostEvent, JobPost, JobPostList } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { JOBS_TABS, JOB_STATUS, JOB_STATUS_LAN } from '@shared/constants/jobs';
import { AggregationBucket, ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { jobsRequisitionsSchema } from '@v2/search/schemas/jobs-requisitions-schema';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { isNotNullable } from '@shared/utilities/object';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { Option } from '@shared/components/form-inputs/input-base';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { LANGUAGE_UPPER_CASE } from '@shared/constants/website-settings';
@Component({
	selector: 'hyr-jobs-requisitions-v2',
	templateUrl: './jobs-requisitions-v2.component.html',
	styleUrls: ['./jobs-requisitions-v2.component.scss'],
})
export class JobsRequisitionsV2Component implements OnInit, OnDestroy {
	userOrgStructures: OrgStructure[] = [];
	websiteSettings!: WebsiteSettings;
	jobPostList: JobPostList | undefined = undefined;
	form: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	received = false;
	params = {};
	JOB_STATUS = JOB_STATUS;
	selectedJobs: string[] = [];
	selectAllJobs = false;
	jobRequisitionType = new Dropdown({
		key: 'jobRequisitionType',
		label: 'requisition_type',
		value: JOB_POST_GENERAL.RECEIVED,
		config: { translationsPrefix: 'man_power_plan', hideTopLabel: true },
		options: [
			{ id: 0, key: 'sent', value: 'sent' },
			{ id: 1, key: 'received', value: 'received' },
		],
	});
	isLoading = false;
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
	isSuperAdmin = false;
	isSiteEmployer = false;
	selectedJobPost!: JobPost;
	currentUserLanguage = '';
	searchInputValue = '';
	jobPostActions = {
		update: () => this.jobPostUpdated(),
		editJob: (event: EditJobPostEvent) => this.openJobPostSubmit(event),
		openModal: (event: EditJobPostEvent) => this.openDetails(event),
		deleteJob: (event: EditJobPostEvent) => this.deleteJobPostItem(event),
	};
	pendingJobsCheckboxes: { [key: string]: Checkbox } = {};
	isCurrentPageSelected = false;
	selectedJobPostList: JobPost[] = [];
	allPendingJobs: JobPost[] = [];
	showViewAllJobs = false;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		private orgStructureService: OrgStructureService,
		private jobPostListService: JobPostListService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('posts', this.postsFormGroup);
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.queryParams = this.activatedRoute.snapshot.queryParams;
			this.selectedOrgStructId = this.queryParams?.org_structure;
			this.received = !(this.queryParams?.requisitionType === JOB_POST_GENERAL.SENT);
			this.form.controls?.jobRequisitionType.setValue(
				this.queryParams.requisitionType || JOB_POST_GENERAL.RECEIVED,
			);
			this.form.controls?.orgStructDropdown?.setValue(this.selectedOrgStructId || null);

			this.checkPermissions();
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get('term') || '';
			this.loadOrganizationStructures();
			this.loadPosts();
		});
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.initRoles();
	}

	checkPermissions(): void {
		if (
			!this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
			!this.isSuperAdmin &&
			!this.isSiteEmployer &&
			!this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_LIST)
		) {
			Promise.resolve().then(() => {
				this.form.controls.jobRequisitionType.setValue(JOB_POST_GENERAL.RECEIVED);
			});
			this.form.controls.jobRequisitionType.disable();
			this.received = true;
		} else {
			this.received =
				!this.queryParams?.requisitionType || this.queryParams?.requisitionType === JOB_POST_GENERAL.RECEIVED;
		}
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
								key: orgStructure?._id,
								value: this.getFieldTranslation.transform(orgStructure),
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

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.loadPosts();
		}
	}

	initRoles(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.canCreate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_CREATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.isSuperAdmin ||
			this.isSiteEmployer;

		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.isSuperAdmin ||
			this.isSiteEmployer;

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.isSuperAdmin ||
			this.isSiteEmployer;
	}

	initUserOrgStructuresDropdown(): void {
		this.orgStructDropdown = new Dropdown({
			key: JOB_POST_GENERAL.ORG_STRUCT_DROPDOWN,
			label: 'man_power_plan.org_structure',
			options: this.userOrgStructures.map((value: any, index: any) => {
				return {
					id: index,
					key: value._id,
					value: this.getFieldTranslation.transform(value),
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
		this.selectedJobs = [];
		this.selectedJobPostList = [];
		this.selectAllJobs = false;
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
		this.isLoading = true;
		this.jobPostListService.setJobPostDefaultParams({
			schema: this.jobsRequestionsSchema,
			params: {
				...(this.received ? { received: true } : { sent: true }),
				requested: true,
			},
		});
		this.jobSeekerJobsService
			.getPublicJobsList({
				...this.params,
				page: this.paginationService.pagination.page,
				sort: JOB_POST_GENERAL.CREATED_AT,
			})
			.subscribe(
				(data: any) => {
					this.searchData = data;
					this.updatePendingAllJobsCheckbox({ status: JOB_STATUS.REQUESTED_PENDING });
					this.filtersV2Service.allAggregations = data?.all_aggregations;
					this.jobPostList = this.filtersV2Service.formatElasticHits(data.hits);
					this.createPendingJobsCheckboxes();
					if (this.selectAllJobs) {
						this.setAllSelectedPendingJobs({ isSelected: this.selectAllJobs });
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
					this.getPendingJobs();
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	createPendingJobsCheckboxes(): void {
		this.jobPostListService.createPendingJobsCheckboxes({
			jobPostListDocs: this.jobPostList?.docs,
			pendingJobsCheckboxes: this.pendingJobsCheckboxes,
			form: this.form,
			inputsGenerator: this.inputsGenerator,
		});

		if (!this.selectAllJobs) {
			this.selectedJobs = [];
		}
	}

	setAllSelectedPendingJobs({ isSelected }: { isSelected: boolean }): void {
		// set all jobs with status Request pending as selected by default if use click on select all pages
		this.jobPostListService.setAllSelectedPendingJobs({
			jobPostListDocs: this.jobPostList?.docs,
			form: this.form,
			isSelected,
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	jobRequisitionTypeChange(event: any): void {
		this.params = [];
		this.received = false;
		this.filtersV2Service.submitSearch({ key: 'requisitionType', value: event.id });
		if (event.id === 'received') {
			this.received = true;
		}
	}

	jobPostUpdated(): void {
		this.loadPosts();
	}

	jobPostSelectionUpdated({ id }: { id: string }): void {
		const index = this.selectedJobs.indexOf(id);
		if (index === -1) {
			this.selectedJobs.push(id);
		} else {
			this.selectedJobs.splice(index, 1);
		}
		// to force onchange in selection component, we need to change ref
		this.selectedJobs = [...this.selectedJobs];
		this.isCurrentPageSelected = this.selectedJobs.length === 0;
	}

	onSelectAllPages({ isSelected }: { isSelected: boolean }): void {
		this.selectAllJobs = isSelected;
		this.selectedJobs = [];
		this.setAllSelectedPendingJobs({ isSelected });
		if (isSelected) {
			this.selectedJobs = this.allPendingJobs.map(({ _id }) => _id);
			this.selectedJobPostList = this.allPendingJobs;
		} else {
			this.selectedJobs = [];
			this.selectedJobPostList = [];
		}
	}

	getPendingJobs(): void {
		this.jobPostListService
			.getAllPendingJobs({
				ids: [],
				fetch_only: true,
				...(isNotNullable(this.selectedOrgStructId) && { org_structure: this.selectedOrgStructId }),
			})
			.subscribe(
				pedningJobs => {
					this.allPendingJobs = pedningJobs;
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	updatePendingAllJobsCheckbox({ status }: { status: string }): void {
		const targetStatus =
			this.currentUserLanguage === LANGUAGE_UPPER_CASE.EN ? status : JOB_STATUS_LAN[status] || '';
		let requestedPendingDocCount = 0;
		const { availability_status: availabilityStatus } = (this.searchData.aggregations as any) || {};
		availabilityStatus?.buckets?.some(({ value }: AggregationBucket) => {
			const valueBuctets = value?.buckets;

			if (valueBuctets?.length) {
				const { doc_count: docCount } = valueBuctets?.find(({ key }) => key === targetStatus) || {};
				if (docCount) {
					requestedPendingDocCount = docCount;
					return true;
				}
			}
			return false;
		});
		this.showViewAllJobs = !!requestedPendingDocCount;
	}

	onSelectFirstPage(event: boolean): void {
		this.selectAllJobs = false;
		this.casAssignRecruiterJobsCount = 0;
		this.selectedJobs = [];
		this.jobPostList?.docs.forEach((job: JobPost) => {
			if (event && job?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
				if (job.basic_details.org_structure_units.some(unit => unit.can_assign_recruiter)) {
					this.casAssignRecruiterJobsCount++;
				}
				job.jobSelected = event;
				this.selectedJobs.push(job._id);
			} else {
				job.jobSelected = false;
			}
			this.form.get(job._id)?.setValue(event);
		});
		if (!event) {
			this.selectedJobs = [];
		}
		this.selectedJobPostList = this.allPendingJobs.filter(({ _id }) => this.selectedJobs.includes(_id));
	}

	openJobPostSubmit({ jobPost, requestJob }: EditJobPostEvent): void {
		this.jobPostListService.openJobPostSubmit({ jobPostId: jobPost._id, requestJob });
	}

	deleteJobPostItem({ jobPost }: { jobPost: JobPost }): void {
		this.jobPostListService.deleteJobPostItem({ jobPostId: jobPost._id }).subscribe(
			() => {
				this.loadPosts();
			},
			() => {},
		);
	}

	jobPostActionClicked({
		action,
		jobPost,
		requestJob,
	}: {
		action: string;
		jobPost?: JobPost;
		requestJob?: boolean;
	}): void {
		this.jobPostActions[action]({ jobPost, requestJob });
	}

	openDetails({ jobPost }: { jobPost: JobPost }): void {
		this.jobPostListService.openJobDetails({ jobPostId: jobPost._id });
	}

	dataReseted(): void {
		this.selectAllJobs = false;
		this.loadPosts();
	}

	createJobCheckbox({ job }: { job: JobPost }): Checkbox {
		return this.jobPostListService.createJobCheckbox({ _id: job._id, jobSelected: job.jobSelected ?? false });
	}

	pendingJobCheckboxUpdated({
		isChecked,
		jobPost: { _id: jobId, ...jobPost },
	}: {
		isChecked: boolean;
		jobPost: JobPost;
	}): void {
		jobPost.jobSelected = isChecked;
		this.form.get(jobId)?.setValue(isChecked);
		this.jobPostSelectionUpdated({ id: jobId });
	}

	ngOnDestroy(): void {
		this.isOrgStructureLastPage = false;
	}
}
