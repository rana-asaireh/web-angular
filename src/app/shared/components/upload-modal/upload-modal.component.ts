import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FileUpload } from '../form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-upload-modal',
	templateUrl: './upload-modal.component.html',
	styleUrls: ['./upload-modal.component.scss'],
})
export class UploadModalComponent implements OnInit {
	@Input() title = '';
	formGroup: FormGroup = new FormGroup({});
	uploadInput: FileUpload = new FileUpload({
		key: 'uploadedFile',
		label: '',
		config: {
			accept: 'image/*',
			hideTopLabel: true,
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			mainHint: '',
			disableDeleteButton: false,
			showPreviewContainer: true,
		},
	});

	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		if (this.uploadInput.config) {
			this.uploadInput.config.mainHint = this.title;
		}
		this.formGroup.addControl('uploadedFile', this.inputsGeneratorService.generateFormControl(this.uploadInput));
	}

	onFileUpdated($event: any): void {
		if ($event.uploadResponse.file_key) {
			this.activeModal.close($event.uploadResponse.file_key);
		}
	}
}
