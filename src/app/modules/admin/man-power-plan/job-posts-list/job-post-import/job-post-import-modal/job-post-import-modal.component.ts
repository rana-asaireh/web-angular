import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostImportService } from '../job-post-import.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Observable, Subject } from 'rxjs';
import { JobPostListService } from '../../job-post-list.service';
import * as Excel from 'exceljs';
import { BULK_UPLOAD_SHEET_NAME } from '@shared/constants/general';
import { EXCEL_EXTENSIONS, FILE_UPLOAD_EXCEL_ACCEPT_VALUES } from '@shared/constants/inputs';
import { BULK_JOB_POST_IMPORT_TYPE } from '@shared/constants/jobs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-job-post-import-modal',
	templateUrl: './job-post-import-modal.component.html',
	styleUrls: ['./job-post-import-modal.component.scss'],
})
export class JobPostImportModalComponent implements OnInit {
	document = document;
	formGroup: FormGroup = new FormGroup({});
	importType = new Radio({
		key: 'import_type',
		label: 'man_power_plan.',
		config: {
			hideTopLabel: true,
			values: [
				{
					value: '',
					label: 'none_on_import_new',
				},
				{
					value: BULK_JOB_POST_IMPORT_TYPE.REQUESTED,
					label: 'requested_on_import_new',
				},
				{
					value: BULK_JOB_POST_IMPORT_TYPE.APPROVED,
					label: 'approved_on_import_new',
				},
			],
		},
	});
	bulkJobPosts!: FileUpload;
	jobsList: any[] = [];
	errorsList: any[] = [];
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.import_jobs_modal_title',
		submitLabel: 'others.import',
	};
	websiteSettings!: WebsiteSettings;
	loading = false;
	progress = 0;

	constructor(
		private inputsService: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		public modalService: NgbActiveModal,
		private jobPostImportService: JobPostImportService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.setBulkJobPostsInput();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();

		this.formGroup = this.inputsService.generateFormGroup([this.importType, this.bulkJobPosts]);
	}

	setBulkJobPostsInput(): void {
		this.bulkJobPosts = new FileUpload({
			key: 'bulkJobPosts',
			label: '',
			config: {
				accept: FILE_UPLOAD_EXCEL_ACCEPT_VALUES,
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				icon: 'ri-upload-2-line',
				customValidator: (file: File): Observable<boolean> => {
					return this.validateJobPostsFile(file);
				},
				disabled: false,
			},
		});
	}

	uploadJobPostsAction(): void {
		this.jobPostListService.uploadBulkJobPosts(this.jobsList, this.formGroup.get('import_type')?.value).subscribe(
			response => {
				if (response.errors?.length) {
					this.errorsList = response.errors;
				} else {
					this.toastService.show(this.translateService.instant('man_power_plan.bulk_import_success'), {
						classname: 'bg-success text-light',
					});
					this.modalService.close();
				}
			},
			(response: HttpErrorResponse) => {
				this.errorsList = response?.error?.errors;
			},
		);
	}

	validateJobPostsFile(file: File): Observable<boolean> {
		this.loading = true;
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				// to prevent user from upload a file when the first still uploading
				this.bulkJobPosts = { ...this.bulkJobPosts, config: { ...this.bulkJobPosts?.config, disabled: true } };
				const rows: any[] = [];
				wb.xlsx
					.load(buffer as any)
					.then(workbook => {
						const sheet = workbook.getWorksheet(BULK_UPLOAD_SHEET_NAME);
						let header: Excel.Row;
						sheet?.eachRow((row, index) => {
							if (index > 1) {
								try {
									const rowObject = this.jobPostImportService.parseRow(
										row,
										header,
										this.websiteSettings,
									);
									this.progress = index;
									rows.push(rowObject);
								} catch (e: any) {
									this.toastService.show(
										this.translateService.instant(`${e?.message} at row: ${index}`),
										{
											classname: 'bg-danger text-light',
										},
									);
									this.loading = false;
								}
							} else {
								header = row;
							}
							this.bulkJobPosts = {
								...this.bulkJobPosts,
								config: { ...this.bulkJobPosts?.config, disabled: false },
							};
						});
						if (rows.length) {
							this.jobsList = rows;
						}
						if (this.progress === sheet?.rowCount) {
							setTimeout(() => {
								this.loading = false;
							}, 1000);
						}
						if (!sheet) {
							this.toastService.show(this.translateService.instant('man_power_plan.wrong_template'), {
								classname: 'bg-danger text-light',
							});
							this.resetFile();
						}
					})
					.catch(() => {
						this.resetFile();
					});
			}
		};
		return subject.asObservable();
	}
	resetFile(): void {
		this.loading = false;
		this.bulkJobPosts = {
			...this.bulkJobPosts,
			config: { ...this.bulkJobPosts?.config, disabled: false },
		};
	}
}
