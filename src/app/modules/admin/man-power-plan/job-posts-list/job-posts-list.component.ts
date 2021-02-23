import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { OrgStructure } from '@shared/models/org-structure';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';
import { JobPostListService } from './job-post-list.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from 'src/app/shared/constants';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = 'budgeted_vacancies';
	jopPostModalReference: NgbModalRef | null = null;
	jobPosts: any;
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
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private orgStructureService: OrgStructureService,
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			// if this.jopPostModalReference then do not open again, its already opened
			if (params['jop-post-popup'] && !this.jopPostModalReference) {
				this.openJobPostSubmit();
			}
		});
		this.form.addControl('jobRequisitionType', this.inputsGenerator.generateFormControl(this.jobRequisitionType));
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
		this.form.addControl('posts', this.postsFormGroup);
		this.loadPosts({});
		this.loadUserOrgStructures();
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
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	loadPosts(options: any): void {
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

	openJobPostSubmit(): void {
		this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'xl' });
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { 'jop-post-popup': true },
			queryParamsHandling: 'merge',
		});
		// here we need to listen when full details clicked, so we close the old popup with xl size, and reopen it with full size and isFullDetails = true
		this.jopPostModalReference.componentInstance.fullDetailsOpened.subscribe((formData: any) => {
			// save already entered form data to show them in the FullDetails mode
			this.jopPostModalReference?.close();
			this.jopPostModalReference = this.modalService.open(JobPostSubmitComponent, { size: 'w-full' });
			this.jopPostModalReference.componentInstance.isFullDetails = true;

			this.jopPostModalReference.shown.subscribe(() => {
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-full-details': true },
					queryParamsHandling: 'merge',
				});
				if (this.jopPostModalReference) {
					this.jopPostModalReference.componentInstance.formInitialValue = formData;
				}
			});
			this.jopPostModalReference.result.then(
				() => {
					this.loadPosts({});
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
				() => {
					// clear rout parmas, as the popup is no longer open
					this.router.navigate([], {
						relativeTo: this.activatedRoute,
						queryParams: { 'jop-post-full-details': undefined },
						queryParamsHandling: 'merge',
					});
				},
			);
		});
		this.jopPostModalReference.result.then(
			() => {
				this.loadPosts({});
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
				});
			},
			() => {
				// clear rout parmas, as the popup is no longer open
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { 'jop-post-popup': undefined },
					queryParamsHandling: 'merge',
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
		this.loadPosts({});
	}

	getSelectedOrgStructure(): any {
		let orgStruct;
		for (const orgStructure of this.userOrgStructures) {
			if (orgStructure._id === this.selectedOrgStructId) {
				orgStruct = orgStructure;
			}
		}
		return orgStruct;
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

	formSubmitted(event: any): void {
		this.resetFormData();
		if (this.selectedOrgStructId === '') {
			return;
		}
		const datePublishedStr = 'datePublished';
		const statusesStr = 'status';
		this.formData.name = event.query;
		const dateFrom = event[datePublishedStr].dateFrom;
		const dateTo = event[datePublishedStr].dateTo;
		this.formData.date.from = dateFrom ? `${dateFrom.day}/${dateFrom.month}/${dateFrom.year}` : null;
		this.formData.date.to = dateTo ? `${dateTo.day}/${dateTo.month}/${dateTo.year}` : null;
		this.addSelectedStatuses(event[statusesStr]);
		this.addSelectedUnits(event);
		console.log(this.formData);
	}

	addSelectedUnits(formValue: any): void {
		const selectAllStr = 'selectAll';
		const orgStruct = this.getSelectedOrgStructure();
		for (const level of orgStruct.levels) {
			this.formData.levels[level._id] = [];
		}

		for (const level of orgStruct.levels) {
			for (const unit of level.units) {
				if (formValue[level._id][selectAllStr]) {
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
		const selectAllStr = 'selectAll';
		const selectAll = statusFormValue[selectAllStr];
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
		if (event.id === 'sent') {
			this.loadPosts({ requested: true });
		}
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
