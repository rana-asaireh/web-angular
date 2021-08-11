import { Location } from '@angular/common';
import { Component, Input, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { BulkCVObject } from '@shared/models/agency.model';
import { Applicants } from '@shared/models/applicant';
import { ErrorResponse } from '@shared/models/errors.model';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { scrollTo } from '@shared/utilities/scroll-to';
import { Observable, Subject } from 'rxjs';
import { ProcessFiltersService } from '../../admin/talent-acquisition/candidate-search/candidates-list/process-filters.service';
import { FiltersSchemaService } from '../../job-seeker/jobs/all-jobs/filters-schema.service';
import { AgencyService } from '../services/agency.service';
import * as Excel from 'exceljs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-agency-applications-list',
	templateUrl: './agency-applications-list.component.html',
	styleUrls: ['./agency-applications-list.component.scss'],
})
export class AgencyApplicationsListComponent implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle: string } | undefined;
	applicationList!: Applicants;
	filterSections: FilterAccordionSection[] = [];
	pagination: Pagination = getPaginationInitials();
	filterParams: { name: string; value: string }[] = [];
	params = {};
	formGroup: FormGroup = new FormGroup({});
	bulkCVFormGroup: FormGroup = new FormGroup({});
	bulkCvs!: FileUpload;

	constructor(
		private location: Location,
		private translateService: TranslateService,
		private agencyService: AgencyService,
		private router: Router,
		private filterService: FiltersSchemaService,
		private ref: ChangeDetectorRef,
		private processFilterService: ProcessFiltersService,
		private inputsGeneratorService: InputsGeneratorService,
		private agenciesService: AgencyService,
		private modalService: NgbModal,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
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
		this.bulkCVFormGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
		this.loadApplicationList();
	}

	loadApplicationList(page = 1, params: { name: string; value: string }[] = []): void {
		if (this.jobInfo) {
			// if jobInfo exists then load uploaded cvs for this job
			this.loadUploadedCVsList(this.jobInfo?.jobId || '', page, params);
		} else {
			// else load shared applications with agency
			this.loadSharedApplicationsList(page);
		}
	}

	loadSharedApplicationsList(page: number): void {
		this.agencyService
			.getSharedApplicationsWithAgency({ page, sort: 'createdAt:-1', ...this.params })
			.subscribe(data => {
				const response = this.processFilterService.parseResponse({ data, page });
				const filters = response.filters;
				this.fillFilterSections(filters);
				this.applicationList = response.responseData;
				this.setPagination({
					page,
					collectionSize: data?.hits?.total?.value,
					pageSize: data?.hits?.hits?.length,
				});
			});
	}

	loadUploadedCVsList(jobPostId: string, page: number, params: { name: string; value: string }[]): void {
		this.agencyService.getUploadedApplicationsToJobPost(jobPostId, { page, params }).subscribe(data => {
			this.applicationList = data;
			this.setPagination({ page: data.page, collectionSize: data.totalDocs, pageSize: data.limit });
		});
	}

	goBack(): void {
		this.location.back();
	}

	fillFilterSections(filters: any): void {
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
						children: this.filterService.getSectionCheckboxesList(filters.country, 'country'),
					},
					{
						type: 'subSection',
						key: 'city',
						title: this.translateService.instant('talent_acquisition.city'),
						children: this.filterService.getSectionCheckboxesList(filters.city, 'city'),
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
				key: 'experience_level',
				title: this.translateService.instant('job_seeker.experience_level'),
				dropDownChildren: true,
				children: this.filterService.getSectionCheckboxesList(filters.experience_level, 'experience_level'),
			},
			{
				type: 'accordion',
				key: 'gender',
				title: this.translateService.instant('job_seeker.gender'),
				dropDownChildren: true,
				children: this.filterService.getSectionCheckboxesList(filters.gender, 'gender'),
			},
		];

		// make a copy of the previous selected filters
		const preFilters = { ...this.formGroup.value };

		this.filterSections = this.filterService.getFilterFacets(filters, filterSections);

		this.ref.detectChanges();
		this.formGroup.patchValue(preFilters);
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		const formGroupValue = data.formGroupValue || data;
		const filterSchema = [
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
				control: formGroupValue?.experience_level,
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
		this.params = this.processFilterService.process(filterSchema);
		this.loadApplicationList();
	}

	setPagination(pagination: { page: number; collectionSize: number; pageSize: number }): void {
		this.pagination = pagination;
	}

	reset(): void {
		this.params = {};
		this.formGroup.reset();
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
						this.agenciesService.validateBulkCvs(rows).subscribe(
							() => {
								subject.next(false);
								this.toastService.show(
									this.translateService.instant(
										'agency.bulk_upload_completed_successfully_check_your_email_for_detailed_report',
									),
									{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
								);
							},
							(error: any) => {
								this.showErrorsListPopup(error);
								subject.next(false);
							},
						);
					}
				});
			}
		};
		return subject.asObservable();
	}

	parseRow(row: Excel.Row): any {
		return {
			first_name: row.getCell(1).text || undefined,
			last_name: row.getCell(2).text || undefined,
			email: row.getCell(3).text || undefined,
			mobile_number: row.getCell(4).text || undefined,
			job_title: row.getCell(5).text || undefined,
			sector_experience: row.getCell(6).text || undefined,
			current_country_of_residence: row.getCell(7).text || undefined,
			current_city_of_residence: row.getCell(8).text || undefined,
			gender: row.getCell(9).text || undefined,
			profile_picture: row.getCell(10).text || undefined,
			cvs: (row.getCell(11).text ? row.getCell(11).text.split(',') : undefined) || undefined,
			date_of_birth: yearMonthDay(generateDateObject(row.getCell(12).value)) || undefined,
			nationality: row.getCell(13).text || undefined,
			highest_education: row.getCell(14).text || undefined,
			certificates: (row.getCell(15).text ? row.getCell(15).text.split(',') : undefined) || undefined,
			years_of_experience: row.getCell(16).text || undefined,
			last_month_salary: row.getCell(17).text || undefined,
			expected_monthly_salary: row.getCell(18).text || undefined,
			availability: row.getCell(19).value ? yearMonthDay(generateDateObject(row.getCell(19).value)) : undefined,
			visa_status: row.getCell(20).text || undefined,
			job_post: row.getCell(21).text || undefined,
		};
	}

	showErrorsListPopup(errorResponse: ErrorResponse): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const errorsMap = {};
		errorResponse.error.errors.forEach(error => {
			const numberMatch = error.msg.match(/^\d+|\d+\b|\d+(?=\w)/g);
			const rowNumber = numberMatch ? +numberMatch[0] : 0;
			const regularExpression = new RegExp(`at row: ` + rowNumber.toString());
			if (errorsMap[rowNumber]) {
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			} else {
				errorsMap[
					rowNumber
				] = `<div class="d-flex flex-column align-items-start mb-3">${this.translateService.instant(
					'row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translateService.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}
}
