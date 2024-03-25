import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-signature-form',
	templateUrl: './signature-form.component.html',
	styleUrls: ['./signature-form.component.scss'],
})
export class SignatureFormComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	@Input() controlName = '';
	@Input() publicActionId!: string;
	signatureImage!: DynamicInput;
	@Input() isInitialSignatureRequired = false;
	constructor() {}

	ngOnInit(): void {
		this.signatureImage = {
			key: `${this.controlName ? this.controlName + '_' : ''}signature_image`,
			placeholder: `talent_acquisition.${this.controlName ? this.controlName + '_' : ''}signature_image`,
			label: `talent_acquisition.${this.controlName ? this.controlName + '_' : ''}signature_image`,
			config: {
				hideTopLabel: true,
				accept: 'image/*',
				extensions: IMAGE_EXTENSIONS,
				showPreviewContainer: true,
				publicActionId: this.publicActionId,
				icon: 'ri-image-line',
			},
			type: INPUT_BUILDER_TYPES.UPLOAD,
		};
	}
}
