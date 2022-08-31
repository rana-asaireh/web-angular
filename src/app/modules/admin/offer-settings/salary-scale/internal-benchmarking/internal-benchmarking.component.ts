import { Component, OnInit } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InternalBenchmarkService } from './service/internal-benchmark.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CSV_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-internal-benchmarking',
	templateUrl: './internal-benchmarking.component.html',
	styleUrls: ['./internal-benchmarking.component.scss'],
})
export class InternalBenchmarkingComponent implements OnInit {
	loading = false;
	reload = false;
	fileUploadDone = false;
	canImport = false;
	formGroup: FormGroup = new FormGroup({});
	uploadCSV: InputBase<string> = new FileUpload({
		key: 'uploadCSV',
		label: 'settings.internal_benchmarking.upload_csv_file',
		config: {
			hideTopLabel: true,
			accept: '.csv',
			extensions: CSV_EXTENSIONS,
			icon: 'upload_file',
			classes: 'text-primary fs-18',
		},
		validation: { required: true },
	});
	constructor(
		private internalBenchmarkService: InternalBenchmarkService,
		private toastService: ToastService,
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.canImport = this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_BENCHMARK_IMPORT);
		this.formGroup = this.inputsGenerator.generateFormGroup([this.uploadCSV]);
	}

	export(): void {
		this.loading = true;
		this.internalBenchmarkService.downloadTemplate().subscribe(
			(response: any) => {
				this.loading = false;
				const csvContent = 'data:text/csv;charset=utf-8,' + response;
				const encodedUri = encodeURI(csvContent);
				// here we need to make download for file
				const link = document.createElement('a');
				link.setAttribute('href', encodedUri);
				link.download = 'template.csv';
				// start download
				link.click();
			},
			(error: any) => {
				this.loading = false;
				this.toastService.show(error?.message || '', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	importExcelFile(uploadContent: any): void {
		this.reload = false;
		this.fileUploadDone = false;
		this.formGroup.reset();
		this.modalService.open(uploadContent, { centered: true });
	}

	fileUpdated(): void {
		this.fileUploadDone = true;
	}

	fileRemoved(): void {
		this.fileUploadDone = false;
	}

	uploadFile(fileKey: string): void {
		this.internalBenchmarkService.importCSVFile(fileKey).subscribe(() => {
			this.reload = true;
			this.fileUploadDone = false;
			this.toastService.show(this.translate.instant('settings.internal_benchmarking.import_successful'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.modalService.dismissAll();
		});
	}

	fileSubmitted(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			if (this.fileUploadDone) {
				// upload file
				this.uploadFile(this.formGroup.value.uploadCSV);
			} else {
				this.toastService.show(this.translate.instant('settings.upload_not_done'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			}
		}
	}
}
