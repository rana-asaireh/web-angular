import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES,
	IMAGE_EXTENSIONS,
	INPUT_BUILDER_TYPES,
	PDF_EXTENSIONS,
	VIDEO_EXTENSIONS,
} from '@shared/constants/inputs';
import { JobSeeker } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Profile } from '@shared/models/profile.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { NAME_REGEX } from '@shared/constants/regex';
import { Schema } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-general-info-modal',
	templateUrl: './general-info-modal.component.html',
	styleUrls: ['./general-info-modal.component.scss'],
})
export class GeneralInfoModalComponent implements OnInit {
	@Input() profile!: Profile;
	isLoading = false;
	isSubmitButtonDisabled = false;
	@Input() schema?: Schema[];

	constructor(
		private profileService: ProfileService,
		private currentUserService: CurrentUserService,
		private localStorageService: LocalStorageService,
		private toastService: ToastService,
		public modal: NgbActiveModal,
	) {}

	formGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		submitLabel: 'others.submit',
		size: '',
		type: 'submit',
		isSubmitButtonDisabled: false,
		isSubmitButtonShown: true,
		isCloseButtonShown: true,
		closeLabel: 'others.cancel',
		title: 'job_seeker.general_information',
	};

	email: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'email',
		label: 'job_seeker.email',
		config: {
			hideTopLabel: false,
			isDisabled: true,
		},
		validations: {
			exists: true,
		},
	};
	profile_picture: DynamicInput = {
		type: INPUT_BUILDER_TYPES.UPLOAD,
		key: 'profile_picture',
		label: 'job_seeker.profile_picture',
		config: {
			hideTopLabel: true,
			fileMaxSize: '3',
			icon: 'ri-user-line',
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
		},
	};
	profile_video: DynamicInput = {
		type: INPUT_BUILDER_TYPES.UPLOAD,
		key: 'profile_video',
		label: 'job_seeker.thirty_second_upload_video',
		config: {
			hideTopLabel: true,
			fileMaxSize: '3',
			icon: 'ri-live-line',
			accept: 'video/*',
			extensions: VIDEO_EXTENSIONS,
		},
	};
	cv: DynamicInput = {
		type: INPUT_BUILDER_TYPES.UPLOAD,
		key: 'cv',
		label: 'job_seeker.cv_new',
		config: {
			hideTopLabel: true,
			icon: 'ri-file-pdf-line',
			accept: '.pdf,.doc,.docx',
			extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
		},
		validations: {
			exists: true,
		},
	};
	first_name: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'first_name',
		label: 'job_seeker.first_name',
		config: {
			hideTopLabel: false,
			custom_hint: 'job_seeker.name_hint',
		},
		validations: {
			exists: true,
			pattern: NAME_REGEX,
			min: 2,
			max: 50,
		},
	};
	middle_name: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'middle_name',
		label: 'job_seeker.middle_name',
		config: {
			hideTopLabel: false,
			custom_hint: 'job_seeker.name_hint',
		},
		validations: { pattern: NAME_REGEX, min: 2, max: 50 },
	};
	last_name: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'last_name',
		label: 'job_seeker.last_name',
		config: {
			hideTopLabel: false,
			custom_hint: 'job_seeker.name_hint',
		},
		validations: {
			exists: true,
			pattern: NAME_REGEX,
			min: 2,
			max: 50,
		},
	};
	grandfatherName: DynamicInput = {
		key: 'grandfather_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'job_seeker.grandfather_name',
		placeholder: 'job_seeker.grandfather_name',
		config: {
			custom_hint: 'job_seeker.name_hint',
		},
		validations: { pattern: NAME_REGEX, min: 2, max: 50 },
	};
	mobile_number: DynamicInput = {
		type: INPUT_BUILDER_TYPES.PHONE,
		key: 'mobile_number',
		label: 'job_seeker.mobile_number',
		config: {
			hideTopLabel: false,
		},
		validations: {
			exists: true,
		},
	};
	employee_id: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'employee_id',
		label: 'job_seeker.employee_id',
		config: {
			hideTopLabel: false,
		},
	};
	current_country_of_residence: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'current_country_of_residence',
		label: 'job_seeker.country',
		dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
		config: {
			hideTopLabel: false,
			withDeleted: true,
		},
		validations: {
			exists: true,
		},
	};
	current_city_of_residence: DynamicInput = {
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		key: 'current_city_of_residence',
		label: 'job_seeker.city',
		dropdown_values_key: DROPDOWN_VALUES.CITIES,
		config: {
			hideTopLabel: false,
			withDeleted: true,
		},
		validations: {
			exists: true,
		},
	};

	ngOnInit(): void {
		this.profile_picture.answer = [this.profile?.profile_picture];
		this.profile_video.answer = [this.profile?.profile_video];
		this.cv.answer =
			this.profile?.cvs.find((cv: any) => cv.default === true)?.file || this.profile?.cvs?.slice(-1)[0]?.file;
		this.current_country_of_residence.answer = [this.profile?.current_country_of_residence?._id || ''];
		this.current_city_of_residence.answer = [this.profile?.current_city_of_residence?._id || ''];
		this.first_name.answer = [this.profile?.first_name || ''];
		this.middle_name.answer = [this.profile?.middle_name || ''];
		this.grandfatherName.answer = [this.profile?.grandfather_name || ''];
		this.last_name.answer = [this.profile?.last_name || ''];
		this.email.answer = [this.profile?.email || ''];
		this.mobile_number.answer = [this.profile?.mobile_number || ''];
		this.employee_id.answer = [this.profile?.employee_id || ''];
		this.applySchemaConfigToDynamicInputs();
	}
	private personalInfoFields: Record<string, DynamicInput> = {
		email: this.email,
		profile_picture: this.profile_picture,
		profile_video: this.profile_video,
		cv: this.cv,
		first_name: this.first_name,
		middle_name: this.middle_name,
		last_name: this.last_name,
		grandfather_name: this.grandfatherName,
		mobile_number: this.mobile_number,
		employee_id: this.employee_id,
		current_country_of_residence: this.current_country_of_residence,
		current_city_of_residence: this.current_city_of_residence,
	};
	private applySchemaConfigToDynamicInputs(): void {
		const personalInfoSchema = this.schema?.find(section => section.apiCallKey === 'personalInformation');
		if (!personalInfoSchema?.fields) {
			return;
		}
		const schemaFieldMap = new Map(personalInfoSchema.fields.map(field => [field.key, field]));
		for (const [key, field] of Object.entries(this.personalInfoFields)) {
			const schemaField = schemaFieldMap.get(key);
			if (schemaField?.config?.hint) {
				field.config = {
					...field.config,
					hint: schemaField.config.hint,
				};
			}
		}
	}
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.isLoading = true;
			const data = {
				...this.formGroup.value,
				mobile_number: this.formGroup.value.mobile_number,
				cv: {
					file: this.formGroup.value.cv,
					default: true,
				},
			};
			this.profileService.submitGeneralInformation(data).subscribe(
				(updatedData: JobSeeker) => {
					const userData = this.currentUserService.getUserData();
					this.localStorageService.setLocalStorageItem(
						'user',
						JSON.stringify({
							token: userData.token,
							refresh_token: userData.refresh_token,
							user: {
								...userData.user,
								full_name: updatedData.full_name,
								first_name: updatedData.first_name,
								middle_name: updatedData.middle_name,
								last_name: updatedData.last_name,
								profile_picture: updatedData.profile_picture,
							},
						}),
					);
					this.currentUserService.setProfilePicture(updatedData.profile_picture);
					this.toastService.show('job_seeker.general_information_v2_update_success', {
						classname: 'bg-success text-light',
					});
					this.modal.close(true);
				},
				() => (this.isLoading = false),
			);
		}
	}

	disableSubmitButton(): void {
		this.isSubmitButtonDisabled = true;
	}

	enableSubmitButton(): void {
		this.isSubmitButtonDisabled = false;
	}
}
