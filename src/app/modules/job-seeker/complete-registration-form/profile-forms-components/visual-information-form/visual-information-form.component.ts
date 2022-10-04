import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { IMAGE_EXTENSIONS, VIDEO_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-visual-information-form',
	templateUrl: './visual-information-form.component.html',
	styleUrls: ['./visual-information-form.component.scss'],
})
export class VisualInformationFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	fieldsList = [];
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() fullWidth = false;
	profilePhoto: InputBase<string> = new FileUpload({
		key: 'profile_picture',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			icon: 'portrait',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.profile_picture',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
			showPreviewContainer: true,
		},
	});
	profileVideo: InputBase<string> = new FileUpload({
		key: 'profile_video',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: 'video/*',
			extensions: VIDEO_EXTENSIONS,
			icon: 'ondemand_video',
			classes: 'text-primary fs-40 lg-thumb',
			bg: '#ffffff',
			mainHint: 'job_seeker.elevator_video',
			subHint: 'job_seeker.maximum_upload_5_mb',
			fileMaxSize: 5,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	get visualInformation(): FormGroup {
		return this.formGroup.controls.visual_information as FormGroup;
	}

	get profilePictureControl(): FormControl {
		return this.visualInformation.controls.profile_picture as FormControl;
	}

	get profileVideoControl(): FormControl {
		return this.visualInformation.controls.profile_video as FormControl;
	}

	ngOnInit(): void {
		this.formGroup.addControl(
			'visual_information',
			new FormGroup({
				profile_picture: this.inputsGenerator.generateFormControl(this.profilePhoto),
				profile_video: this.inputsGenerator.generateFormControl(this.profileVideo),
			}),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
			setTimeout(() => {
				this.profilePictureControl.patchValue(changes.fields.currentValue[0]?.value);
				this.profileVideoControl.patchValue(changes.fields.currentValue[1]?.value);
				this.profilePhoto.value = changes.fields.currentValue[0].value;
				if (changes.fields.currentValue[0]?.validations?.exists) {
					this.profilePhoto.validation = {
						...this.profilePhoto.validation,
						required: true,
					};
				}
				this.profileVideo.value = changes.fields.currentValue[1].value;
				if (changes.fields.currentValue[1]?.validations?.exists) {
					this.profileVideo.validation = {
						...this.profileVideo.validation,
						required: true,
					};
				}
				// trigger ngOnChange
				this.profilePhoto = { ...this.profilePhoto };
				this.profileVideo = { ...this.profileVideo };
			});
		}
	}

	// on upload file success get file name
	photoUpdated(data: any): void {
		this.profilePhoto.value = data.uploadResponse.file_key;
		this.profilePictureControl.patchValue(this.profilePhoto.value);
	}

	// on upload file success get file name
	videoUpdated(data: any): void {
		this.profileVideo.value = data.uploadResponse.file_key;
		this.profileVideoControl.patchValue(this.profileVideo.value);
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
