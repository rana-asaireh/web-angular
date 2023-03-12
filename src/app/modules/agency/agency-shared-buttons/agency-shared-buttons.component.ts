import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { downloadFile } from '@shared/utilities/download-file';
import { map, Observable } from 'rxjs';
import { AgencyService } from '../services/agency.service';

@Component({
	selector: 'hyr-agency-shared-buttons',
	templateUrl: './agency-shared-buttons.component.html',
	styleUrls: ['./agency-shared-buttons.component.scss'],
})
export class AgencySharedButtonsComponent implements OnInit {
	@Input() jobId!: string | undefined;
	@Input() type = 'applications';
	@Output() uploadedFile = new EventEmitter();
	bulkCVFormGroup: FormGroup = new FormGroup({});
	bulkCvs!: FileUpload;

	constructor(
		private agencyService: AgencyService,
		private inputsGeneratorService: InputsGeneratorService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				showValidationMsg: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agencyService.validateCvsFile(file, this.jobId || '').pipe(
						map((result: any) => {
							if (!result) {
								this.uploadedFile.emit();
							}
							return false;
						}),
					);
				},
				classes: 'w-100',
			},
		});
		this.bulkCVFormGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe((fileData: { file_key: string }) => {
			downloadFile(
				apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
				fileData.file_key,
			);
		});
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.jobId }]);
	}
}
