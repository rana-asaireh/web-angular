import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EducationInformation, Language, Profile, WorkExperience } from '@shared/models/profile.model';
import { SchemaGeneratorService } from '../../../complete-registration-form/services/schema-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-profile-base',
	templateUrl: './profile-base.component.html',
	styleUrls: ['./profile-base.component.scss'],
})
export class ProfileBaseComponent implements OnInit {
	@Input() fields: Profile | undefined;
	@Input() editable = true;
	@Input() extendedFields: any;
	@Output() sectionUpdated = new EventEmitter<any>();
	populatedFields: any;
	schema = {};
	sectionExisted = false;
	modalOptions = {
		ariaLabelledBy: 'modal-basic-title',
		centered: true,
		scrollable: true,
		size: 'xl',
		animation: true,
		windowClass: 'modal-dialog-scrollable w-100 text-capitalize',
	};
	sectionData = {};
	modalContent: any;
	constructor(
		public modalService: NgbModal,
		public schemaGeneratorService: SchemaGeneratorService,
		public currentUserService: CurrentUserService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.populatedFields = { ...JSON.parse(JSON.stringify(this.fields)) };
		this.translateFieldsValues();
		[this.sectionExisted, this.schema] = this.checkSectionIfExisted(this.schema, this.fields);
	}

	translateFieldsValues(): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			[
				'education_information',
				'work_experiences',
				'languages',
				'gender',
				'visa_status',
				'nationality',
				'current_country_of_residence',
				'current_city_of_residence',
				'experience_level',
				'functional_area',
				'highest_education',
				'sector_experience',
				'country',
				'sector',
				'city',
				'marital_status',
				'current_job_type',
				'second_nationality',
				'notice_period',
			].map((value: string) => {
				if (this.fields && this.fields[value]) {
					if (value === 'languages') {
						this.fields.languages.map((language: Language) => {
							translateDropDownField(language.language);
						});
					} else if (value === 'work_experiences') {
						this.fields.work_experiences.map((workExperience: WorkExperience) => {
							translateDropDownField(workExperience.country);
							translateDropDownField(workExperience.city);
							translateDropDownField(workExperience.sector);
						});
					} else if (value === 'education_information') {
						this.fields.education_information.map((education: EducationInformation) => {
							translateDropDownField(education.country);
							translateDropDownField(education.city);
							translateDropDownField(education.university_or_school);
							translateDropDownField(education.field_of_study);
							translateDropDownField(education.educational_qualification);
						});
					} else {
						translateDropDownField(this.fields[value]);
					}
				}
			});
		}
	}

	checkSectionIfExisted(schema: any, fields: any): any[] {
		let sectionExisted = false;
		Object.keys(schema).map((key: any) => {
			schema[key].existed = fields && key in fields;
			sectionExisted = sectionExisted || schema[key].existed;
		});
		return [sectionExisted, schema];
	}

	openModal(content: any, type: string, fields: any[] = [], extendedFields: DynamicInput[] = []): void {
		if (this.fields) {
			const modal = this.modalService.open(content, this.modalOptions);
			if (this.fields[type]) {
				this.populatedFields = { ...JSON.parse(JSON.stringify(this.fields)) };
				const sectionValue = [...JSON.parse(JSON.stringify(this.populatedFields[type]))];
				modal.componentInstance.sectionData = { value: sectionValue };
			} else {
				if (this.fields) {
					const values = Object.keys(this.schema).map((field: any) => {
						if (field && this.fields && this.fields[field]) {
							return {
								name: field,
								value: this.fields[field],
							};
						}
						return {
							name: field,
							value: '',
						};
					});
					modal.componentInstance.sectionData = values;
				}
			}
			if (modal.componentInstance.fields) {
				modal.componentInstance.fields = fields;
				modal.componentInstance.selectedHighestEducation = this.fields.highest_education;
			}
			if (extendedFields?.length) {
				modal.componentInstance.extendedFields = extendedFields;
			}
			modal.componentInstance.profile = this.fields;
			modal.result.then(
				result => {
					if (result) {
						this.sectionUpdated.emit({ updated: true });
					}
				},
				() => {},
			);
		}
	}
}
