import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import { BulkCVObject } from '@shared/models/agency.model';
import * as Excel from 'exceljs';
import { Observable, Subject } from 'rxjs';
import { AgencyService } from '../../agency.service';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;
	bulCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});

	constructor(
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private agenciesService: AgencyService,
	) {}

	ngOnInit(): void {
		this.bulCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			validation: { required: false },
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				hideTopLabel: true,
				asButton: true,
				showPreviewContainer: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.validateCvsFile(file);
				},
			},
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulCvs]);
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
							},
							(error: any) => {
								console.log(error);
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
			cvs: row.getCell(11).text || undefined,
			date_of_birth: row.getCell(12).text || undefined,
			nationality: row.getCell(13).text || undefined,
			highest_education: row.getCell(14).text || undefined,
			years_of_experience: row.getCell(15).text || undefined,
			last_month_salary: row.getCell(16).text || undefined,
			expected_monthly_salary: row.getCell(17).text || undefined,
			availability: row.getCell(18).text || undefined,
			visa_status: row.getCell(19).text || undefined,
			job_post: row.getCell(20).text || undefined,
		};
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload_cv', { jobPost: this.sharedJob.job_post._id }]);
	}
}
