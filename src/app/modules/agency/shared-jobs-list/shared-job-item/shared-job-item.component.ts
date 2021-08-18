import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import { BulkCVObject } from '@shared/models/agency.model';
import { ErrorResponse } from '@shared/models/errors.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import * as Excel from 'exceljs';
import { Observable, Subject } from 'rxjs';
import { AgencyService } from '../../services/agency.service';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;
	bulkCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});

	constructor(
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private agenciesService: AgencyService,
		private modalService: NgbModal,
		private translateService: TranslateService,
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
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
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
			visa_expiry_date: row.getCell(21).value
				? yearMonthDay(generateDateObject(row.getCell(21).value))
				: undefined,
			job_post: row.getCell(22).text || undefined,
		};
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.sharedJob.job_post._id }]);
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
