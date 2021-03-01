import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { JobPostListService } from '../job-post-list.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from 'src/app/shared/constants';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Observable, Subscription } from 'rxjs';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-job-post-item-wrapper',
	templateUrl: './job-post-item-wrapper.component.html',
	styleUrls: ['./job-post-item-wrapper.component.scss'],
})
export class JobPostItemWrapperComponent implements OnInit, OnDestroy {
	@Input() type = '';
	@Input() events: Observable<void> | undefined;
	@Output() addBudgetedVacanciesClicked = new EventEmitter<any>();
	@Output() editJobPostItem: EventEmitter<JobPost> = new EventEmitter();

	private reloadSubscription: Subscription | undefined;
	jobPosts: JobPost[] = [];
	pagination: Pagination = PAGINATION_INITIALS;
	form: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	userOrgStructures: OrgStructure[] = [];
	selectedOrgStructId = '';
	filterSections: any[] = [];
	statuses: any[] = [];
	formData: any = {
		name: '',
		levels: {},
		statuses: [],
		date: { from: '', to: '' },
	};
	received = false;

	jobRequisitionType = new Dropdown({
		key: 'jobRequisitionType',
		label: '',
		options: [
			{ id: 0, key: 'sent', value: 'man_power_plan.sent' },
			{ id: 1, key: 'received', value: 'man_power_plan.received' },
		],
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

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private orgStructureService: OrgStructureService,
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
		this.form.addControl('posts', this.postsFormGroup);
		if (this.type === 'job_requisitions') {
			setTimeout(() => this.form.controls.jobRequisitionType.setValue('sent'));
		}
		this.loadPosts();
		this.loadUserOrgStructures();
		if (this.events !== undefined) {
			this.reloadSubscription = this.events.subscribe(() => this.loadPosts());
		}
	}

	ngOnDestroy(): void {
		if (this.events !== undefined && this.reloadSubscription !== undefined) {
			this.reloadSubscription.unsubscribe();
		}
	}

	loadUserOrgStructures(): void {
		this.orgStructureService.getCurrentUserOrgStructures().subscribe(
			(data: any) => {
				this.userOrgStructures = data;
				this.orgStructDropdown = new Dropdown({
					key: 'orgStructDropdown',
					label: '',
					options: data.map((value: any, index: any) => {
						return {
							id: index,
							key: value._id,
							value: value.name,
						};
					}),
				});
				this.form.addControl(
					'orgStructDropdown',
					this.inputsGenerator.generateFormControl(this.orgStructDropdown),
				);
				this.ref.detectChanges();
				if (this.orgStructDropdown.options[0]) {
					this.form.controls.orgStructDropdown.setValue(this.orgStructDropdown.options[0].key);
					this.orgStructureChange({ id: this.orgStructDropdown.options[0].key });
				}
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	initOrgStructureDropdown(id: string): void {
		setTimeout(() => this.form.controls.orgStructDropdown.setValue(id));
		this.orgStructureChange({ id });
	}

	loadPosts(): void {
		const options = {
			planned: false,
			requested: false,
		};
		if (this.type === 'budgeted_vacancies') {
			options.planned = true;
		} else if (!this.received) {
			options.requested = true;
		}
		this.jobPostListService.getJobPosts({ page: this.pagination.page, ...options }).subscribe(
			(data: any) => {
				this.jobPosts = data.docs;
				this.setPagination(data.page, data.totalDocs, data.limit);
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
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
		if (this.selectedOrgStructId === '') {
			return;
		}
		// add statuses and dates
		const dateSection = {
			type: 'accordion',
			key: 'datePublished',
			title: this.translate.instant('settings.man_power_plan_search.date_published'),
			isDateRange: true,
		};
		const statusSection = {
			type: 'accordion',
			key: 'status',
			title: this.translate.instant('settings.man_power_plan_search.status'),
			isStatus: true,
			children: [],
		};
		this.jobPostListService.getStatuses().subscribe((data: any) => {
			for (const status of data) {
				(statusSection.children as Array<any>).push({ name: status.name, id: status._id });
				this.statuses.push({ name: status.name, id: status._id });
			}
			this.filterSections.push(dateSection);
			this.filterSections.push(statusSection);
		});
	}

	orgStructureChange(event: any): void {
		if (event.id === undefined) {
			this.selectedOrgStructId = '';
			this.resetSections();
			return;
		}
		this.selectedOrgStructId = event.id;
		this.resetSections();
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			const section = {
				type: 'accordion',
				key: level._id,
				title: level.name,
				children: [],
			};
			for (const unit of level.units) {
				(section.children as Array<any>).push({ name: unit.name, id: unit._id });
			}
			this.filterSections.push(section);
		}
	}

	filterFormSubmitted(event: any): void {
		this.resetFormData();
		if (this.selectedOrgStructId === '') {
			return;
		}
		this.formData.name = event.query;
		const dateFrom = event.datePublished.dateFrom;
		const dateTo = event.datePublished.dateTo;
		this.formData.date.from = dateFrom ? `${dateFrom.day}/${dateFrom.month}/${dateFrom.year}` : null;
		this.formData.date.to = dateTo ? `${dateTo.day}/${dateTo.month}/${dateTo.year}` : null;
		this.addSelectedStatuses(event.status);
		this.addSelectedUnits(event);
		console.log(this.formData);
	}

	addSelectedUnits(formValue: any): void {
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			this.formData.levels[level._id] = [];
		}

		for (const level of orgStruct.levels) {
			for (const unit of level.units) {
				if (formValue[level._id].selectAll) {
					this.formData.levels[level._id].push(unit._id);
					continue;
				}
				if (formValue[level._id][unit._id]) {
					this.formData.levels[level._id].push(unit._id);
				}
			}
		}

		for (const level of orgStruct.levels) {
			if (this.formData.levels[level._id].length === 0) {
				delete this.formData.levels[level._id];
			}
		}
	}

	resetFormData(): void {
		this.formData.name = '';
		this.formData.levels = {};
		this.formData.statuses = [];
		this.formData.date.from = '';
		this.formData.date.to = '';
	}

	addSelectedStatuses(statusFormValue: any): void {
		const selectAll = statusFormValue.selectAll;
		for (const status of this.statuses) {
			if (selectAll) {
				this.formData.statuses.push(status.id);
				continue;
			}
			if (statusFormValue[status.id]) {
				this.formData.statuses.push(status.id);
			}
		}
	}

	jobRequisitionTypeChange(event: any): void {
		this.received = false;
		if (event.id === 'sent') {
			this.loadPosts();
		}
		if (event.id === 'received') {
			this.received = true;
		}
	}

	addBudgetedVacancies(): void {
		this.addBudgetedVacanciesClicked.emit();
	}

	jobPostUpdated(): void {
		this.loadPosts();
	}
}
