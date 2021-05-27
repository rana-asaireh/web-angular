import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-upload-cv-submit-form',
	templateUrl: './upload-cv-submit-form.component.html',
	styleUrls: ['./upload-cv-submit-form.component.scss'],
})
export class UploadCvSubmitFormComponent implements OnInit {
	constructor(private inputGeneratorService: InputsGeneratorService) {}

	form!: FormGroup;
	schemas: InputBase<string>[] = [
		new TextBox({
			key: 'first_name',
			value: '',
			label: 'agency.first_name',
			placeholder: 'agency.first_name',
			validation: {
				required: true,
			},
		}),
		new TextBox({
			key: 'last_name',
			value: '',
			label: 'agency.last_name',
			placeholder: 'agency.last_name',
			validation: {
				required: true,
			},
		}),
		new Datepicker({
			key: 'date_of_birth',
			label: 'agency.date_of_birth',
			placeholder: '',
			validation: { required: true },
		}),
		new Dropdown({
			key: 'nationality',
			label: 'agency.nationality',
			placeholder: 'agency.nationality',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new Dropdown({
			key: 'educational_qualification',
			label: 'agency.educational_qualification',
			placeholder: 'agency.educational_qualification',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new FileUpload({
			key: 'certification',
			label: '',
			value: '',
			config: {
				hideTopLabel: true,
				accept: 'pdf/*',
				icon: 'upload_file',
				classes: 'text-primary fs-40',
				mainHint: 'agency.certification',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
			},
		}),
		new Dropdown({
			key: 'country',
			label: 'agency.current_location',
			placeholder: 'agency.country',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new Dropdown({
			key: 'city',
			label: 'agency.city',
			placeholder: 'agency.city',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new Dropdown({
			key: 'experience',
			label: 'agency.experience',
			placeholder: 'agency.experience',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new TextBox({
			key: 'current_salary',
			label: 'agency.current_salary',
			validation: { required: true },
		}),
		new TextBox({
			key: 'expected_salary',
			label: 'agency.expected_salary',
			validation: { required: true },
		}),
		new Datepicker({
			key: 'availability',
			label: 'agency.availability',
			placeholder: '',
			validation: { required: true },
		}),
		new PhoneInput({
			key: 'phone',
			type: 'phone-input',
			label: 'agency.phone',
			value: '',
			validation: { required: true },
		}),
		new TextBox({
			key: 'email_id',
			type: 'email',
			label: 'agency.email_id',
			validation: { required: true },
		}),
		new Dropdown({
			key: 'visa_status',
			label: 'agency.visa_status',
			placeholder: 'agency.visa_status',
			options: [],
			validation: { required: true },
		}),
		new Dropdown({
			key: 'visa_category',
			label: 'agency.visa_category',
			placeholder: 'agency.visa_category',
			config: {
				isSearchable: true,
			},
			options: [],
			validation: { required: true },
		}),
		new Datepicker({
			key: 'visa_expiry_date',
			label: 'agency.visa_expiry_date',
			placeholder: '',
			validation: { required: true },
		}),
		new FileUpload({
			key: 'profile_picture',
			label: '',
			value: '',
			config: {
				hideTopLabel: true,
				accept: 'image/*',
				icon: 'portrait',
				classes: 'text-primary fs-40',
				mainHint: 'agency.profile_picture',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
			},
		}),
		new FileUpload({
			key: 'cv',
			label: '',
			value: '',
			config: {
				hideTopLabel: true,
				accept: 'pdf/*',
				icon: 'upload_file',
				classes: 'text-primary fs-40',
				mainHint: 'agency.upload_cv',
				subHint: 'job_seeker.maximum_upload_3_mb',
				fileMaxSize: 3,
			},
		}),
	];

	ngOnInit(): void {
		this.form = this.inputGeneratorService.generateFormGroup(this.schemas);
	}
}
