import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from 'src/app/shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from 'src/app/shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from 'src/app/shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-general-information-modal',
	templateUrl: './general-information-modal.component.html',
	styleUrls: ['./general-information-modal.component.scss'],
})
export class GeneralInformationModalComponent implements OnInit {
	public formGroup: FormGroup = new FormGroup({});
	cv: InputBase<string> = new FileUpload({
		key: 'cv',
		type: 'file-upload',
		label: 'CV',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	video: InputBase<string> = new FileUpload({
		key: 'video',
		type: 'file-upload',
		label: 'Video',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		config: {
			hideTopLabel: false,
		},

		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		config: {
			hideTopLabel: false,
		},
		validation: { required: true },
	});
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		config: {
			hideTopLabel: false,
		},
		value: '+966598224258',
		validation: { required: true },
	});
	country: InputBase<string> = new Dropdown({
		key: 'country',
		type: 'text',
		label: 'country',
		config: {
			hideTopLabel: false,
		},
		options: [
			{
				id: 1,
				key: 'ksa',
				value: 'KSA',
			},
		],
		validation: { required: true },
	});
	socialNetwork: InputBase<string> = new Dropdown({
		key: 'social_network',
		type: 'text',
		label: 'Choose Social Media',
		config: {
			hideTopLabel: false,
		},
		options: [
			{
				id: 1,
				key: 'facebook',
				value: 'Facebook',
			},
			{
				id: 2,
				key: 'twitter',
				value: 'Twitter',
			},
			{
				id: 3,
				key: 'linkedin',
				value: 'Linkedin',
			},
		],
		validation: { required: true },
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		type: 'text',
		label: 'city',
		config: {
			hideTopLabel: false,
		},
		options: [
			{
				id: 1,
				key: 'jeddah',
				value: 'Jeddah',
			},
		],
		validation: { required: true },
	});

	summary: InputBase<string> = new TextArea({
		key: 'summary',
		label: '',
		config: {
			rows: 5,
		},
		validation: { required: true },
	});
	socials: any[] = [];
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modal: NgbActiveModal,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.country,
			this.city,
			this.summary,
			this.video,
			this.socialNetwork,
		]);
		this.formGroup.addControl('phone_number', this.inputsGenerator.generateFormControl(this.mobileNumber));
		this.ref.detectChanges();
	}
	changed(event: any): void {
		this.socials.push(event);
	}
}
