import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { IMAGE_EXTENSIONS } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-registration-form-settings-modal',
	templateUrl: './registration-form-settings-modal.component.html',
	styleUrls: ['./registration-form-settings-modal.component.scss'],
})
export class RegistrationFormSettingsModalComponent implements OnInit {
	@Input() advancedSettings: { arabic_name: string; icon: string; image: string; is_background: boolean } | undefined;
	modalSchema: ModalWrapper = {
		title: 'settings.form_builder.registration_form_settings',
		submitLabel: 'others.update',
		type: 'submit',
		submitDisabled: false,
	};
	formGroup: FormGroup = new FormGroup({});
	arabicName: InputBase<string> = new TextBox({
		key: 'arabic_name',
		label: 'others.arabic_name',
	});
	image: InputBase<string> = new FileUpload({
		key: 'image',
		label: 'settings.form_builder.image',
		config: {
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
		},
	});
	icon: InputBase<string> = new TextBox({
		key: 'icon',
		label: 'settings.form_builder.icon',
	});
	isBackground = new Checkbox({
		key: 'is_background',
		label: 'settings.form_builder.set_as_background',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-1',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.arabicName.value = this.advancedSettings?.arabic_name;
		this.image.value = this.advancedSettings?.image;
		this.icon.value = this.advancedSettings?.icon;
		this.isBackground.value = this.advancedSettings?.is_background;
		this.formGroup = this.inputsGeneratorService.generateFormGroup([
			this.arabicName,
			this.image,
			this.icon,
			this.isBackground,
		]);
	}

	selectIcon($event: string): void {
		if (this.icon.value === $event) {
			this.icon.value = '';
			this.formGroup.patchValue({ icon: null });
		} else {
			this.icon.value = $event;
			this.formGroup.patchValue({ icon: $event });
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
