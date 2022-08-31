import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DOC_EXTENSIONS, PDF_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-upload-cv-form',
	templateUrl: './upload-cv-form.component.html',
	styleUrls: ['./upload-cv-form.component.scss'],
})
export class UploadCvFormComponent implements OnInit {
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() formGroup: FormGroup = new FormGroup({});

	cv: InputBase<string> = new FileUpload({
		key: 'file',
		label: '',
		value: '',
		config: {
			hideTopLabel: true,
			accept: '.pdf, .doc, .docx',
			extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			bg: '#ffffff',
			mainHint: 'job_seeker.cv',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
			showPreviewContainer: true,
			showPreviewFile: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'cvs',
			new FormGroup({
				file: this.inputsGenerator.generateFormControl(this.cv),
				default: this.fb.control(true),
			}),
		);
		if (this?.sectionFormData?.length && this.sectionFormData.value && this.sectionFormData.value[0]) {
			this.formGroup.get('cvs')?.patchValue(this.sectionFormData.value[0]);
		}
	}

	get cvForm(): FormGroup {
		return this.formGroup.get('cvs') as FormGroup;
	}

	checkFieldAvailable(fieldName: string): boolean {
		return this.fields.filter((field: any) => field.name === fieldName);
	}
}
