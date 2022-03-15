import { RegistrationFormItemModel } from './../../../shared/models/registration-form-item.model';
import { RegistrationFormService } from './../../job-seeker/registration-form/services/registration-form.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Location } from '@angular/common';
import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { getPaginationInitials } from '@shared/constants';
import { Applicants } from '@shared/models/applicant';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { scrollTo } from '@shared/utilities/scroll-to';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { FiltersSchemaService } from '../../job-seeker/jobs/all-jobs/filters-schema.service';
import { AgencyService } from '../services/agency.service';
import { ElasticResponse } from '@shared/models/elastic.model';

@Component({
	selector: 'hyr-agency-applications-list',
	templateUrl: './agency-applications-list.component.html',
	styleUrls: ['./agency-applications-list.component.scss'],
})
export class AgencyApplicationsListComponent implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle: string } | undefined;
	@Input() agencyId!: string;
	applicationList!: Applicants;
	filterSections: FilterAccordionSection[] = [];
	pagination: Pagination = getPaginationInitials();
	filterParams: { name: string; value: string }[] = [];
	params = {};
	formGroup: FormGroup = new FormGroup({});
	bulkCVFormGroup: FormGroup = new FormGroup({});
	bulkCvs!: FileUpload;
	registrationForms!: RegistrationFormItemModel[];
	reInitFilterCategoryList = false;

	constructor(
		private location: Location,
		private translateService: TranslateService,
		public agencyService: AgencyService,
		private router: Router,
		private filterService: FiltersSchemaService,
		private ref: ChangeDetectorRef,
		private processFilterService: ProcessFiltersService,
		private inputsGeneratorService: InputsGeneratorService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private registrationFormService: RegistrationFormService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agencyService.validateCvsFile(file, this.jobInfo?.jobId || '').pipe(
						map((result: any) => {
							if (!result) {
								this.loadApplicationList();
							}
							return result;
						}),
					);
				},
				classes: 'w-100',
			},
		});
		this.bulkCVFormGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.loadApplicationList();
		});
	}

	loadApplicationList(page = 1): void {
		if (this.jobInfo) {
			// if jobInfo exists then load uploaded cvs for this job
			this.loadUploadedCVsList(this.jobInfo?.jobId || '', page);
		} else {
			// else load shared applications with agency
			this.loadSharedApplicationsList(page);
		}
	}

	loadSharedApplicationsList(page: number): void {
		if (this.agencyId) {
			this.params = {
				...this.params,
				agency: this.agencyId,
			};
		}
		combineLatest([
			this.agencyService.getSharedApplicationsWithAgency({ page, sort: 'createdAt:-1', ...this.params }),
			this.registrationFormService.getRegistrationFormList(),
		]).subscribe(([data, registrationForms]) => {
			this.registrationForms = registrationForms;
			const response = this.processFilterService.parseResponse({ data, page });
			const filters = response.filters;
			this.fillFilterSections(filters);
			this.applicationList = response.responseData;
			this.setPagination({
				page,
				collectionSize: data?.hits?.total?.value,
				pageSize: this.pagination.pageSize,
			});
			scrollTo();
		});
	}

	loadUploadedCVsList(jobPostId: string, page: number): void {
		this.params = {
			...this.params,
			...(this.agencyId && { agency: this.agencyId }),
			...(jobPostId && { job_post: jobPostId }),
			sort: 'createdAt:-1',
			page,
		};
		this.agencyService.getUploadedApplicationsToJobPost(this.params).subscribe((data: ElasticResponse) => {
			const response = this.processFilterService.parseResponse({
				data,
				page: this.pagination.page,
			});
			const filters = response.filters;
			this.fillFilterSections(filters);
			this.applicationList = response.responseData;
			this.setPagination({
				page: this.pagination?.page,
				collectionSize: data?.hits?.total?.value,
				pageSize: this.pagination.pageSize,
			});
		});
	}

	goBack(): void {
		this.location.back();
	}

	fillFilterSections(filters: any): void {
		const experienceKey = filters?.experience_level?.length ? 'experience_level' : 'experience_levels';
		const filterSections = [
			{
				type: 'custom',
				key: 'location',
				title: this.translateService.instant('talent_acquisition.location'),
				children: [
					{
						type: 'subSection',
						key: 'country',
						title: this.translateService.instant('talent_acquisition.country'),
						children: this.filterService.getSectionCheckboxesList(
							filters?.country?.length ? filters?.country : filters?.countries,
							'country',
						),
					},
					{
						type: 'subSection',
						key: 'city',
						title: this.translateService.instant('talent_acquisition.city'),
						children: this.filterService.getSectionCheckboxesList(
							filters?.city?.length ? filters.city : filters.cities,
							'city',
						),
					},
				],
			},
			{
				type: 'custom',
				key: 'personalInformation',
				title: this.translateService.instant('talent_acquisition.personal_information'),
				children: [
					new TextBox({
						key: 'name',
						label: 'talent_acquisition.name',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'talent_acquisition.enter_name',
					}),
					new PhoneInput({
						key: 'mobile_number',
						label: 'talent_acquisition.mobile_number',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'talent_acquisition.enter_mobile_number',
					}),
					new TextBox({
						key: 'email',
						label: 'talent_acquisition.email',
						value: '',
						type: 'email',
						config: {
							classes: 'w-100',
						},
						placeholder: 'talent_acquisition.enter_email',
					}),
					new TextBox({
						key: 'reference_id',
						label: 'talent_acquisition.reference_id_number',
						value: '',
						config: {
							classes: 'w-100',
						},
						placeholder: 'talent_acquisition.enter_reference_id_number',
					}),
				],
			},
			{
				type: 'accordion',
				key: experienceKey,
				title: this.translateService.instant('job_seeker.experience_level'),
				dropDownChildren: true,
				children: this.filterService.getSectionCheckboxesList(
					filters?.experience_level?.length ? filters.experience_level : filters.experience_levels,
					experienceKey,
				),
			},
			{
				type: 'accordion',
				key: 'gender',
				title: this.translateService.instant('job_seeker.gender'),
				dropDownChildren: true,
				children: this.filterService.getSectionCheckboxesList(filters.gender, 'gender'),
			},
		];
		if (this.registrationForms && this.registrationForms?.length > 1) {
			filterSections.unshift({
				type: 'accordion',
				key: 'registration_form',
				title: this.translate.instant('job_seeker.registration_form'),
				children: this.filterService.getSectionCheckboxesList(filters.registration_form, 'registration_form'),
			});
		}
		// make a copy of the previous selected filters
		const preFilters = { ...this.formGroup.value };

		this.filterSections = this.filterService.getFilterFacets(filters, filterSections);
		this.ref.detectChanges();
		this.formGroup.patchValue(preFilters);
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		const formGroupValue = data.formGroupValue || data;
		const experienceContorl = formGroupValue?.experience_level?.length
			? formGroupValue?.experience_level
			: formGroupValue?.experience_levels;
		const filterSchema = [
			{
				name: 'name',
				control: formGroupValue?.personalInformation?.name,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue?.personalInformation?.email,
				single: true,
			},
			{
				name: 'mobile',
				control: formGroupValue?.personalInformation?.mobile_number,
				single: true,
			},
			{
				name: 'reference_id',
				control: formGroupValue?.personalInformation?.reference_id,
				single: true,
			},
			{
				name: 'country',
				control: formGroupValue?.location?.country,
			},
			{
				name: 'city',
				control: formGroupValue?.location?.city,
			},
			{
				name: 'experience_level',
				control: experienceContorl,
			},
			{
				name: 'gender',
				control: formGroupValue?.gender,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
		];
		this.params = this.processFilterService.processFilters(filterSchema);
		this.loadApplicationList();
		scrollTo();
	}

	setPagination(pagination: { page: number; collectionSize: number; pageSize: number }): void {
		this.pagination = pagination;
	}

	reset(): void {
		this.params = {};
		this.formGroup.reset();
		this.reInitFilterCategoryList = true;
		this.loadApplicationList();
	}

	changePage(event: any): void {
		this.setPagination({
			page: event,
			collectionSize: this.pagination.collectionSize,
			pageSize: this.pagination.pageSize,
		});
		scrollTo();
		this.loadApplicationList(this.pagination.page);
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.jobInfo?.jobId }]);
	}

	redirectToJobDetails(): void {
		this.router.navigate(['agency/job-details/' + this.jobInfo?.jobId]);
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe(fileData => {
			const blob = new Blob([fileData], {
				type: 'application/octet-stream',
			});
			downloadFileUsingBlob('template.xls', blob);
		});
	}
}
