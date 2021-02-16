import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';

@Component({
	selector: 'hyr-visual-information-form',
	templateUrl: './visual-information-form.component.html',
	styleUrls: ['./visual-information-form.component.scss'],
})
export class VisualInformationFormComponent implements OnInit, OnChanges {
	formGroup: FormGroup = new FormGroup({});
	uploadedPhoto = '';
	fieldsList = [];
	@Input() fields: any;
	photo: InputBase<string> = new FileUpload({
		key: 'photo',
		label: '',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			icon: 'portrait',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.profile_picture',
			subHint: 'job_seeker.maximum_upload_3_mb',
		},
	});
	video: InputBase<string> = new FileUpload({
		key: 'video',
		label: '',
		config: {
			hideTopLabel: true,
			accept: 'video/*',
			icon: 'ondemand_video',
			classes: 'text-primary fs-40 lg-thumb',
			bg: '#ffffff',
			mainHint: 'job_seeker.elevator_video',
			subHint: 'job_seeker.maximum_upload_5_mb',
		},
	});

	constructor() {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes.fields.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}
	}

	// on upload file success get file name
	fileUpdated(data: any): void {
		this.uploadedPhoto = data.uploadResponse.file_key;
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
