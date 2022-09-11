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
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
										}
									}
								} else if (!field.pre_defined) {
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
