import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencySharedJob } from '@shared/models/agency-shared-jobs.model';
import * as Excel from 'exceljs';
import { Observable, of } from 'rxjs';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	@Input() sharedJob!: AgencySharedJob;
	bulCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});

	constructor(private router: Router, private inputsGeneratorService: InputsGeneratorService) {}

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
				customValidator: this.validateCvsFile,
			},
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulCvs]);
	}

	validateCvsFile(file: File): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();

		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(1);
					sheet.eachRow((row, rowIndex) => {
						console.log(row.values, rowIndex);
					});
				});
			}
		};
		return of(false);
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload_cv', { jobPost: this.sharedJob.job_post._id }]);
	}
}
