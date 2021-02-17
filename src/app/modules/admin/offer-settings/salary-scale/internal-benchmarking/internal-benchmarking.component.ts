import { Component, OnInit } from '@angular/core';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '../../../../../shared/components/form-inputs/components/file-upload/file-upload';
import { InternalBenchmarkService } from './service/internal-benchmark.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-internal-benchmarking',
	templateUrl: './internal-benchmarking.component.html',
	styleUrls: ['./internal-benchmarking.component.scss'],
})
export class InternalBenchmarkingComponent implements OnInit {
	loading = false;
	reload = false;
	formGroup: FormGroup = new FormGroup({});
	uploadCSV: InputBase<string> = new FileUpload({
		key: 'uploadCSV',
		label: 'settings.internal_benchmarking.upload_csv_file',
		config: {
			hideTopLabel: true,
			accept: '.csv',
		},
	});
	constructor(
		private internalBenchmarkService: InternalBenchmarkService,
		private toastService: ToastService,
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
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
		this.modalService.open(uploadContent, { centered: true });
	}

	fileUpdated(data: any): void {
		this.internalBenchmarkService.importCSVFile(data.uploadResponse.file_key).subscribe(
			() => {
				this.reload = true;
				this.toastService.show(this.translate.instant('settings.internal_benchmarking.import_successful'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			(error: any) => {
				this.toastService.show(error?.message || '', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
