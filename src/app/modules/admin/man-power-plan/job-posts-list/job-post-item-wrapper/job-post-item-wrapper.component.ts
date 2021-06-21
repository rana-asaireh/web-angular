import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { JobPostListService } from '../job-post-list.service';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ADMIN_ROLES, FIXED_ROLES, getPaginationInitials } from 'src/app/shared/constants';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Observable, Subscription } from 'rxjs';
import { EditJobPostEvent } from '@shared/models/job-post-item.model';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';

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
	@Input() websiteSettings: any;
	@Output() addBudgetedVacanciesClicked = new EventEmitter<any>();
	@Output() editJobPostItem: EventEmitter<EditJobPostEvent> = new EventEmitter();
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();

	private reloadSubscription: Subscription | undefined;
	jobPostList: any = {};
	pagination: Pagination = getPaginationInitials();
	form: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	filterSections: any[] = [];
	statuses: any[] = [];
	formData: any = {
		name: '',
		levels: {},
		units: [],
		statuses: [],
		date: { from: '', to: '' },
	};
	received = false;
	params: { name: string; value: any }[] = [];

	jobRequisitionType = new Dropdown({
		key: 'jobRequisitionType',
		label: '',
		options: [
			{ id: 0, key: 'sent', value: 'man_power_plan.sent' },
			{ id: 1, key: 'received', value: 'man_power_plan.received' },
		],
		config: {
			classes: 'mt-2',
		},
	});
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'bg-white',
		},
	});
	selectAllPages = new Checkbox({
		key: 'selectAllPages',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'bg-white',
		},
	});
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private jobPostListService: JobPostListService,
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
		this.form.addControl('posts', this.postsFormGroup);
		if (this.type === 'job_requisitions') {
			this.checkPermissions();
		}
		this.loadPosts();
		this.initUserOrgStructuresDropdown();
		if (this.events !== undefined) {
			this.reloadSubscription = this.events.subscribe(() => this.loadPosts());
		}

		this.initRoles();
	}

	checkPermissions(): void {
		if (
			!this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) &&
			!this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) &&
			!this.currentUserService.isSuperAdmin()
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
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.isSuperAdmin();

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_DELETE) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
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

	loadPosts(): void {
		this.params = this.params.filter(param => {
			return (
				param.name !== 'org_structures' &&
				param.name !== 'planned' &&
				param.name !== 'sent' &&
				param.name !== 'received' &&
				param.name !== 'sort'
			);
		});
		if (this.selectedOrgStructId !== '') {
			this.params.unshift({ name: 'org_structures', value: this.selectedOrgStructId });
		}
		if (this.type === 'budgeted_vacancies') {
			this.params.unshift({ name: 'planned', value: true });
		} else if (!this.received) {
			this.params.unshift({ name: 'sent', value: true });
		} else {
			this.params.unshift({ name: 'received', value: true });
		}
		this.params.unshift({ name: 'sort', value: 'created_at:-1' });
		this.jobPostListService
			.getJobPosts({ page: this.pagination.page, params: this.params })
			.subscribe((data: any) => {
				this.jobPostList = data;
				this.setPagination(data.page, data.totalDocs, data.limit);
			});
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
			key: this.type + 'status',
			hideSearchBar: true,
			title: this.translate.instant('man_power_plan.status'),
			isStatus: true,
			children: [],
		};
		for (const status of this.statusList) {
			if (status.name.includes('Requested')) {
				(statusSection.children as Array<any>).push({ name: status.name, id: this.type + status._id });
				this.statuses.push({ name: status.name, id: this.type + status._id });
			}
		}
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
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			const section = {
				type: 'accordion',
				hideSearchBar: true,
				key: this.type + level._id,
				title: level.name,
				children: [],
			};
			for (const unit of level.units) {
				(section.children as Array<any>).push({ name: unit.name, id: this.type + unit._id });
			}
			this.filterSections.splice(this.filterSections.length - 1, 0, section);
		}
	}

	filterFormSubmitted(event: any): void {
		event = event.formGroupValue ? event.formGroupValue : event;
		this.params = [];
		this.resetFormData();
		if (this.selectedOrgStructId === '') {
			if (event[this.type + 'status']) {
				this.addSelectedStatuses(event[this.type + 'status']);
			}
			this.formData.name = event.query;
			this.sendFiltersData();
			return;
		}
		this.formData.name = event.query;
		if (event.datePublished) {
			this.formData.date.from = event.datePublished.dateFrom ? yearMonthDay(event.datePublished.dateFrom) : null;
			this.formData.date.to = event.datePublished.dateTo ? yearMonthDay(event.datePublished.dateTo) : null;
		}
		if (event[this.type + 'status']) {
			this.addSelectedStatuses(event[this.type + 'status']);
		}
		this.addSelectedUnits(event);
		this.sendFiltersData();
	}

	sendFiltersData(): void {
		if (this.formData.name) {
			this.params.push({ name: 'title', value: this.formData.name });
		}
		for (const unit of this.formData.units) {
			this.params.push({ name: 'units', value: unit });
		}
		for (const status of this.formData.statuses) {
			this.params.push({ name: 'statuses', value: status });
		}
		this.loadPosts();
	}

	addSelectedUnits(formValue: any): void {
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			const formLevel = formValue[this.type + level._id];
			if (formLevel) {
				this.formData.levels[level._id] = [];
				if (formLevel['selectAll' + this.type + level._id]) {
					this.formData.levels[level._id].push(...level.units.map((unit: any) => unit._id));
					this.formData.units.push(
						...level.units.map((unit: any) => (unit._id || '').replace(this.type, '')),
					);
				} else {
					for (const unit of level.units) {
						if (formLevel[this.type + unit._id]) {
							this.formData.levels[level._id].push((unit._id || '').replace(this.type, ''));
							this.formData.units.push((unit._id || '').replace(this.type, ''));
						}
					}
				}
			}
		}
	}

	resetFormData(): void {
		this.formData.name = '';
		this.formData.levels = {};
		this.formData.units = [];
		this.formData.statuses = [];
		this.formData.date.from = '';
		this.formData.date.to = '';
	}

	addSelectedStatuses(statusFormValue: any): void {
		const selectAll = statusFormValue.selectAllstatus;
		for (const status of this.statuses) {
			if (selectAll) {
				this.formData.statuses.push((status.id || '').replace(this.type, ''));
				continue;
			}
			if (statusFormValue[status.id]) {
				this.formData.statuses.push((status.id || '').replace(this.type, ''));
			}
		}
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

	ngOnDestroy(): void {
		if (this.events !== undefined && this.reloadSubscription !== undefined) {
			this.reloadSubscription.unsubscribe();
		}
	}
}
