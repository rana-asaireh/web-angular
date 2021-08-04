import { JobPostListService } from './../job-post-list.service';
import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { OrgStructure } from '@shared/models/org-structure';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ADMIN_ROLES, FIXED_ROLES, getPaginationInitials } from 'src/app/shared/constants';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Observable, Subject, Subscription } from 'rxjs';
import { EditJobPostEvent } from '@shared/models/job-post-item.model';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '../../../talent-acquisition/candidate-search/candidates-list/process-filters.service';
import { FiltersSchemaService } from 'src/app/modules/job-seeker/jobs/all-jobs/filters-schema.service';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import * as Excel from 'exceljs';
import { BulkCVObject } from '@shared/models/agency.model';
import { downloadFile } from '@shared/utilities/download-file';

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
	filtersForm: FormGroup = new FormGroup({});
	postsFormGroup: FormGroup = new FormGroup({});
	uploadFormGroup: FormGroup = new FormGroup({});
	orgStructDropdown: any;
	selectedOrgStructId = '';
	filterSections: any[] = [];
	statuses: any[] = [];
	received = false;
	params = {};
	filters: any;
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

    bulkCvs!: FileUpload;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private translate: TranslateService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private router: Router,
        private jobPostListService: JobPostListService,
		private jobSeekerJobsService: JobSeekerJobsService,
		private processFilterService: ProcessFiltersService,
		private filterService: FiltersSchemaService,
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

        this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'man_power_plan.import_jobs',
			validation: { required: false },
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.validateCvsFile(file);
				},
				classes: 'w-100',
			},
		});
		this.uploadFormGroup = this.inputsGenerator.generateFormGroup([this.bulkCvs]);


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
		this.jobSeekerJobsService
			.getPublicJobsList({ ...this.params, page: this.pagination.page, sort: 'created_at:-1' })
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({ data, page: this.pagination.page });
				this.filters = response.filters;
				this.jobPostList = response.responseData;
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, data?.hits?.hits?.length);
				this.fillFilterSections();
			});
	}
	fillFilterSections(): void {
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

			// give some time for left-side-filter to re-render
			setTimeout(() => {
				this.filtersForm.patchValue(preFilters);
			}, 100);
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
	}

	filterFormSubmitted(event: any): void {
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
		this.params = this.processFilterService.process(filterSchema);
		this.loadPosts();
	}

	resetFormData(): void {
		this.params = [];
		this.filtersForm.reset();
		this.pagination.page = 1;
		this.loadPosts();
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
    validateCvsFile(file: File): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const rows: BulkCVObject[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(1);
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(row));
						}
					});
					if (rows.length) {
                        console.log(rows)
                    }
				});
			}
		};
		return subject.asObservable();
	}
    parseRow(row: Excel.Row): any {
		return {
            job_title: row.getCell(1).text,
            visible_to_job_seeker: row.getCell(2).text,
            org_structure: row.getCell(3).text,
            org_structure_units: row.getCell(4).text,
            recruiters: row.getCell(5).text,
            approvers: row.getCell(6).text,
            hiring_managers: row.getCell(7).text,
            budgeted: row.getCell(8).text,
            number_of_vacancies: row.getCell(9).text,
            job_type: row.getCell(10).text,
            job_country: row.getCell(11).text,
            job_city: row.getCell(12).text,
            sector: row.getCell(13).text,
            functional_area: row.getCell(14).text,
            minimum_education: row.getCell(15).text,
            applicant_experience_level: row.getCell(16).text,
            benefits: row.getCell(17).text,
            salary_scale_units: row.getCell(18).text,
            start_date: row.getCell(19).text,
            expiry_date: row.getCell(20).text,
            joining_date: row.getCell(21).text,
            immediately: row.getCell(22).text,
            years_of_experience_from: row.getCell(23).text,
            years_of_experience_to: row.getCell(24).text,
            expected_salary_from: row.getCell(25).text,
            expected_salary_to: row.getCell(26).text,
            internal_hiring: row.getCell(27).text,
            job_description: row.getCell(28).text,
            job_requirements: row.getCell(29).text,
            preferable_applicant_country: row.getCell(30).text,
            preferable_driving_license: row.getCell(31).text,
            preferable_martial_status: row.getCell(32).text,
            preferable_skills: row.getCell(33).text,
            preferable_languages: row.getCell(34).text,
            preferable_nationalities: row.getCell(35).text,
            preferable_visa_status: row.getCell(36).text,
            selection_criteria_applicant_country: row.getCell(37).text,
            selection_criteria_applicant_age: row.getCell(38).text,
            selection_criteria_applicant_city: row.getCell(39).text,
            selection_criteria_applicant_years_of_experience: row.getCell(40).text,
            selection_criteria_applicant_nationality: row.getCell(41).text,
            selection_criteria_applicant_experience_level: row.getCell(42).text,
            selection_criteria_applicant_gender: row.getCell(43).text,
            selection_criteria_applicant_language: row.getCell(44).text,
		};
	}

    downloadBulkJobPostTemplate(): void {
		this.jobPostListService.getBulkJobPostTemplate().subscribe(fileData => {
			const blob = new Blob([fileData], {
				type: 'application/octet-stream',
			});
			downloadFile('template.xls', blob);
		});
	}
}
