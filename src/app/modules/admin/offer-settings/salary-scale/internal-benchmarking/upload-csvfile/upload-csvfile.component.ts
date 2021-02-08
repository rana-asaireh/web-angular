import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../../shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '../../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FileUpload } from '../../../../../../shared/components/form-inputs/components/file-upload/file-upload';
import { InternalBenchmarkService } from '../service/internal-benchmark.service';

@Component({
	selector: 'hyr-upload-csvfile',
	templateUrl: './upload-csvfile.component.html',
	styleUrls: ['./upload-csvfile.component.scss'],
})
export class UploadCSVFileComponent implements OnInit {
	// @Output() fileUpdated = new EventEmitter<any>();

	formGroup: FormGroup = new FormGroup({});
	logo: InputBase<string> = new FileUpload({
		key: 'logo',
		label: 'settings.theme.change_logo',
		config: {
			hideTopLabel: false,
			accept: '*/*',
			classes: '',
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private internalBenchmarkService: InternalBenchmarkService,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.logo]);
	}

	fileUpdated(data: any): void {
		console.log(data.uploadResponse.file_key);
		this.internalBenchmarkService.importCSVFile(data.uploadResponse.file_key).subscribe(
			(ddata: any) => {
				console.log(ddata);
			},
			error => {
				console.log(error);
			},
		);
	}
}
