import { TranslateService } from '@ngx-translate/core';
import { ToastService } from './../../../../../../shared/services/toast/toast.service';
import { JobPostImportService } from './../job-post-import.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputsGeneratorService } from './../../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { BULK_JOB_POST_IMPORT_TYPE, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Observable, Subject } from 'rxjs';
import { JobPostListService } from '../../job-post-list.service';
import * as Excel from 'exceljs';

@Component({
	selector: 'hyr-job-post-import-modal',
	templateUrl: './job-post-import-modal.component.html',
	styleUrls: ['./job-post-import-modal.component.scss'],
})
export class JobPostImportModalComponent implements OnInit {
	formGroup = new FormGroup({});
	importType = new Radio({
		key: 'import_type',
		label: 'man_power_plan.',
		config: {
			hideTopLabel: true,
			classes: 'align-items-baseline',
			values: [
				{
					value: '',
					label: 'none_on_import',
				},
				{
					value: BULK_JOB_POST_IMPORT_TYPE.REQUESTED,
					label: 'requested_on_import',
				},
				{
					value: BULK_JOB_POST_IMPORT_TYPE.APPROVED,
					label: 'approved_on_import',
				},
			],
		},
		validation: { required: false },
	});
	bulkCvs!: FileUpload;

	jobsList: any[] = [];

	constructor(
		private inputsService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		public modalService: NgbActiveModal,
		private jobPostImportService: JobPostImportService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: '',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				hideTopLabel: true,
				icon: 'upload_file',
				classes: 'text-primary fs-40',

				customValidator: (file: File): Observable<boolean> => {
					return this.validateCvsFile(file);
				},
			},
		});
		this.formGroup = this.inputsService.generateFormGroup([this.importType, this.bulkCvs]);
	}

	uploadJobPostsAction(): void {
		this.jobPostListService
			.uploadBulkJobPosts(this.jobsList, this.formGroup.get('import_type')?.value)
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('man_power_plan.bulk_import_success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.modalService.close();
			});
	}

	validateCvsFile(file: File): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const rows: any[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(1);
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							const rowItem = this.jobPostImportService.parseRow(row);
							const rowObject = {
								basic_details: {
									title: rowItem.job_title,
									org_structure: rowItem.org_structure,
									org_structure_units: rowItem.org_structure_units,
									recruiters: rowItem.recruiters.split(',').map((recruiter: string) => recruiter.trim()),
									approvers: rowItem.approvers
										?.split(',')
										?.reduce((arr: any[], approverObject: string) => {
											const approverItems = approverObject.split(':');
											const object = arr.find(
												(item: any) => item.unit_id === approverItems[0].trim(),
											);
											if (object) {
												object.admins.push(approverItems[1].trim());
											} else {
												arr.push({
													unit_id: approverItems[0].trim(),
													admins: [approverItems[1].trim()],
												});
											}
											return arr;
										}, []),
									hiring_managers: rowItem.hiring_managers
										?.split(',')
										?.reduce((arr: any[], approverObject: string) => {
											const approverItems = approverObject.split(':');
											const object = arr.find(
												(item: any) => item.unit_id === approverItems[0].trim(),
											);
											if (object) {
												object.admins.push(approverItems[1].trim());
											} else {
												arr.push({
													unit_id: approverItems[0].trim(),
													admins: [approverItems[1].trim()],
												});
											}
											return arr;
										}, []),
									budgeted: rowItem.budgeted,
									number_of_vacancies: rowItem.number_of_vacancies,
								},
								extra_details: {
									job_type: rowItem.job_type,
									job_country: rowItem.job_country,
									job_city: rowItem.job_city,
									sector: rowItem.sector,
									functional_area: rowItem.functional_area,
									minimum_education: rowItem.minimum_education,
									experience_level: rowItem.applicant_experience_level,
									benefits: rowItem.benefits?.split(','),
									salary_scale_units: rowItem.salary_scale_units?.split(','),
									start_date: rowItem.start_date,
									expiry_date: rowItem.expiry_date,
									years_of_experience_from: rowItem.years_of_experience_from,
									years_of_experience_to: rowItem.years_of_experience_to,
									expected_monthly_salary_from: rowItem.expected_monthly_salary_from,
									expected_monthly_salary_to: rowItem.expected_monthly_salary_to,
									internal_hiring: rowItem.internal_hiring,
									job_description: rowItem.job_description,
									job_requirements: rowItem.job_requirements,
									joining_date: rowItem.joining_date,
									immediately: rowItem.immediately,
								},
								preferable: {
									driving_license: rowItem.preferable_driving_license,
									country: rowItem.preferable_applicant_country,
									marital_status: rowItem.preferable_marital_status,
									skills: rowItem.preferable_skills.split(',')?.map((skill: string) => skill.trim()),
									languages: rowItem.preferable_languages
										.split(',')
										?.map((language: string) => language.trim()),
									visa_status: rowItem.preferable_visa_status,
									gender: rowItem.preferable_gender.trim(),
									nationalities: rowItem.preferable_nationalities
										.split(',')
										?.map((country: string) => country.trim()),
								},
								selection_criteria: {
									applicant_location: rowItem.selection_criteria_applicant_country,
									applicant_city: rowItem.selection_criteria_applicant_city,
									age: rowItem.selection_criteria_applicant_age,
									years_of_experience: rowItem.selection_criteria_applicant_years_of_experience,
									applicant_nationality: rowItem.selection_criteria_applicant_nationality,
									experience_level: rowItem.selection_criteria_applicant_experience_level,
									gender: rowItem.selection_criteria_applicant_gender,
									language: rowItem.selection_criteria_applicant_language,
								},
								job_code: rowItem.job_code,
							};
							rows.push(rowObject);
						}
					});
					if (rows.length) {
						this.jobsList = rows;
					}
				});
			}
		};
		return subject.asObservable();
	}
}
