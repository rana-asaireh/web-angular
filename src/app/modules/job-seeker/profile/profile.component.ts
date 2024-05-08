import { ProfileService } from './services/profile.service';
import { Component, OnInit } from '@angular/core';
import { Profile } from '@shared/models/profile.model';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';

@Component({
	selector: 'hyr-profile',
	templateUrl: './profile.component.html',
	styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
	fields: Profile | undefined;
	customSections: RegistrationFormSection[] = [];
	extendedFields = {};

	constructor(private profileService: ProfileService) {}

	ngOnInit(): void {
		this.loadProfileData();
	}

	updated = (): void => {
		this.loadProfileData();
	};

	loadProfileData = (): void => {
		this.profileService.profile().subscribe((data: Profile) => {
			Object.keys(data.custom_fields).forEach(key => {
				const customFieldValue = data.custom_fields[key];
				// If field value is array and first item contains job_seeker, then its a multi dropdown list
				if (Array.isArray(customFieldValue) && customFieldValue.length && customFieldValue[0].job_seeker) {
					data[key] = customFieldValue.map((fieldValueItem: DropdownItem) => fieldValueItem._id);
				}
			});
			this.fields = { ...JSON.parse(JSON.stringify(data)) };

			// call dynamic registration form fields schema just for new dynamic reg forms
			if (data.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(data.registration_form._id);
			}
		});
	};

	getRegistrationFormDetails(id: string): void {
		this.profileService.getProfileSchema(id).subscribe((data: RegistrationForm) => {
			const customSteps = data.steps
				.map((step: RegistrationFormStep) => {
					// generate array of custom field with custom composites and their children fields
					return step.sections
						.map((section: RegistrationFormSection) => {
							const customFields: DynamicInput[] = [];
							section.fields.forEach((field: DynamicInput) => {
								// get the composite if at least on of its children is custom
								if (field.type === COMPOSITE) {
									const customCompositeFields: DynamicInput[] = [];
									if (field.pre_defined) {
										this.extendedFields[field.key] = field.children?.filter(
											(compositeField: DynamicInput) => {
												return !compositeField.pre_defined;
											},
										);
									}
									this.extendedFields = { ...JSON.parse(JSON.stringify(this.extendedFields)) };
									if (!field.pre_defined) {
										field.children?.forEach((compositeField: DynamicInput) => {
											if (!compositeField.pre_defined) {
												customCompositeFields.push(compositeField);
											} else if (
												this.fields &&
												(!this.fields[compositeField.key] ||
													(Array.isArray(this.fields?.[compositeField.key]) &&
														!this.fields?.[compositeField.key]?.length))
											) {
												this.fields[compositeField.key] = this.fields[field.key][0][
													compositeField.key
												];
												this.fields = { ...this.fields };
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
										}
									}
								} else if (!field.pre_defined) {
									if (
										field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST &&
										field.multiple &&
										this.fields?.[field.key]
									) {
										this.fields[field.key] = this.fields[field.key].map(
											(option: DropdownItem) => option._id,
										);
									}
									customFields.push(field);
								}
							});
							section.fields = customFields;

							return section;
						})
						.filter((customSection: RegistrationFormSection) => {
							return customSection.fields?.length;
						});
				})
				.filter((customSection: RegistrationFormSection[]) => {
					return customSection.length;
				});
			// flatten all steps sections into one array
			this.customSections = [].concat.apply([], customSteps as any);
		});
	}
}
