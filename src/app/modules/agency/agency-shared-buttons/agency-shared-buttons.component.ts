import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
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
	@Output() cvAdded = new EventEmitter();
	bulkCVFormGroup: FormGroup = new FormGroup({});
	bulkCvs!: FileUpload;
	agencyCandidateProtectedWorkFlow = false;

	constructor(
		private agencyService: AgencyService,
		private inputsGeneratorService: InputsGeneratorService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'agency.import_bulk_cv',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				fileUploadBtnIcon: 'ri-download-line',
				fileUploadType: 'as-button',
				block: true,
				withoutUploadPrefix: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				showValidationMsg: false,
				customValidator: (file: File): Observable<boolean> => {
					return this.agencyService
						.validateCvsFile(this.agencyCandidateProtectedWorkFlow, file, this.jobId || '')
						.pipe(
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
		this.loadWebSiteSettings();
	}

	loadWebSiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.agencyCandidateProtectedWorkFlow = data.apply_new_agency_work_flow;
		});
	}

	downloadBulkCvTemplate(): void {
		this.agencyService
			.getBulkCvTemplate(this.agencyCandidateProtectedWorkFlow)
			.subscribe((fileData: { file_key: string }) => {
				downloadFile(
					apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
					fileData.file_key,
				);
			});
	}

	openUploadCVModal(): void {
		this.agencyService.openApplyToJobModal({ jobId: this.jobId }).then(() => {
			this.cvAdded.emit();
		});
	}
}
