import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { EducationLevelsService } from '../../../../admin/dropdown-values/education-levels/education-levels.service';
import { UniversitiesService } from '../../../../admin/dropdown-values/universities/universities.service';
import { DROPDOWN_VALUES_SECTION_TYPES, GRADES } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { StudyMajorsService } from '../../../../admin/dropdown-values/study-majors/study-majors.service';
import { generateDateObject } from '@shared/utilities/dates';
import { SchemaGeneratorService } from '../../services/schema-generator.service';
import { CompleteRegistrationFormService } from '../../services/complete-registration-form.service';
import { camelCase } from '@shared/utilities/string';
import { HighestEducation } from '@shared/models/profile.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-education-form',
	templateUrl: './educations-form.component.html',
	styleUrls: ['./educations-form.component.scss'],
})
export class EducationsFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() experiencesLevels: ExperienceLevel[] = [];
	@Input() fields: any;
	@Input() sectionFormData: any;
	@Input() selectedHighestEducation: HighestEducation = {
		__v: 0,
		_id: '',
		job_post: '',
		job_post_enabled: false,
		job_seeker: '',
		job_seeker_enabled: false,
		order: 1,
		id: 1,
		key: '',
	};
	@Input() websiteSettings!: WebsiteSettings;
	educationsList: any = [];
	fieldsList = [];
	selectedCountryId = '';

	// generate inputs schemas
	country = this.schemaGeneratorService.generateSchema('country');
	city = this.schemaGeneratorService.generateSchema('city');
	universityOrSchool = this.schemaGeneratorService.generateSchema('university_or_school');
	fieldOfStudy = this.schemaGeneratorService.generateSchema('field_of_study');
	educationalQualification = this.schemaGeneratorService.generateSchema('educational_qualification');
	gradingSystem = this.schemaGeneratorService.generateSchema('grading_system');
	grade = this.schemaGeneratorService.generateSchema('grade');
	startDate = this.schemaGeneratorService.generateSchema('start_date');
	endDate = this.schemaGeneratorService.generateSchema('end_date');
	currentlyStudying = this.schemaGeneratorService.generateSchema('currently_studying', false);

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private educationLevelsService: EducationLevelsService,
		private universitiesService: UniversitiesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private studyMajorsService: StudyMajorsService,
		private ref: ChangeDetectorRef,
		private schemaGeneratorService: SchemaGeneratorService,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	ngOnInit(): void {
		this.initializeSchema();
		this.getCountriesList();
		this.getEducationQualificationsList();
		this.fillGradingSystemList();
		this.getStudyMajorsList();
	}

	initializeSchema(): void {
		this.country = this.schemaGeneratorService.generateSchema(
			'country',
			this.completeRegistrationFormService.getFieldValidation('country', this.fields).exists || false,
		);
		this.city = this.schemaGeneratorService.generateSchema(
			'city',
			this.completeRegistrationFormService.getFieldValidation('city', this.fields).exists || false,
		);
		this.universityOrSchool = this.schemaGeneratorService.generateSchema(
			'university_or_school',
			this.completeRegistrationFormService.getFieldValidation('university_or_school', this.fields).exists ||
				false,
		);
		this.fieldOfStudy = this.schemaGeneratorService.generateSchema(
			'field_of_study',
			this.completeRegistrationFormService.getFieldValidation('field_of_study', this.fields).exists || false,
		);
		this.educationalQualification = this.schemaGeneratorService.generateSchema(
			'educational_qualification',
			this.completeRegistrationFormService.getFieldValidation('educational_qualification', this.fields).exists ||
				false,
		);
		this.gradingSystem = this.schemaGeneratorService.generateSchema(
			'grading_system',
			this.completeRegistrationFormService.getFieldValidation('grading_system', this.fields).exists || false,
		);
		this.grade = this.schemaGeneratorService.generateSchema(
			'grade',
			this.completeRegistrationFormService.getFieldValidation('grade', this.fields).exists || false,
		);
		this.startDate = this.schemaGeneratorService.generateSchema(
			'start_date',
			this.completeRegistrationFormService.getFieldValidation('start_date', this.fields).exists || false,
		);
		this.endDate = this.schemaGeneratorService.generateSchema(
			'end_date',
			this.completeRegistrationFormService.getFieldValidation('end_date', this.fields).exists || false,
		);
		this.currentlyStudying = this.schemaGeneratorService.generateSchema(
			'currently_studying',
			this.completeRegistrationFormService.getFieldValidation('currently_studying', this.fields).exists || false,
		);
		if (this.websiteSettings) {
			this.setDefaultValues(this.websiteSettings);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		} else if (changes.selectedHighestEducation?.currentValue) {
			this.getEducationQualificationsList();
			this.educationForms.controls.forEach((_, index: number) => {
				setTimeout(() => {
					this.educationFormGroup(index).controls.educational_qualification.patchValue([]);
					this.getEducationQualificationsList('', changes.selectedHighestEducation?.currentValue.id);
				});
			});
		}
		this.initializeSchema();
		this.initializeForm();
		this.getStudyMajorsList();
		this.fillGradingSystemList();
		// for new user registration
		if (changes?.sectionFormData?.currentValue?.value?.length === 0 && this.educationForms.length < 1) {
			this.addNewForm();
		} else {
			changes?.sectionFormData?.currentValue?.value.map((item: any) => {
				// in update case dont init more forms than number of already saved
				if (this.educationForms.length < changes?.sectionFormData?.currentValue?.value?.length) {
					this.addNewForm();
				}
				// if selected option not available in response page then push it
				for (const [key] of Object?.entries(item)) {
					this.pushAlreadySelectedItemToOptions(key, item);
				}
				this.educationsList.push({
					city: item.city?._id,
					country: item.country?._id,
					currently_studying: item.currently_studying,
					educational_qualification: item.educational_qualification?._id,
					end_date: generateDateObject(item.end_date),
					field_of_study: item.field_of_study?._id,
					grade: item.grade,
					grading_system: item.grading_system,
					start_date: generateDateObject(item.start_date),
					university_or_school: item.university_or_school?._id,
				});
				if (this.grade.validation) {
					this.grade.validation.max = item.grading_system;
				}
			});
			this.ref.detectChanges();
			this.educationForms.patchValue(this.educationsList);
		}
	}

	// get educationForms group control
	get educationForms(): FormArray {
		return this.formGroup.get('education_information') as FormArray;
	}

	// if selected option not available in response page then push it
	pushAlreadySelectedItemToOptions(key: string, item: any): void {
		try {
			if (item[key] === 'country') {
				this.countryChanged({ id: item.country?._id });
			}
			this[camelCase(key)]?.options.push({
				id: this[camelCase(key)]?.options?.length,
				key: item[key]?._id,
				value: item[key]?.job_seeker,
			});
		} catch (e) {}
	}

	educationFormGroup(index: number): FormGroup {
		return this.educationForms.controls[index] as FormGroup;
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this[dropDown].options.splice(
			0,
			this[dropDown]?.options?.length,
			...list.map((item: any, index: number) => {
				return {
					id: index,
					key: item._id,
					value: item.job_seeker,
				};
			}),
		);
	}

	fillGradingSystemList(): void {
		this.gradingSystem.options = GRADES.map((grade: number, index: number) => {
			return {
				id: index,
				key: grade.toString(),
				value: grade.toString(),
			};
		});
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'country');
			});
	}

	getEducationQualificationsList(searchQuery: any = '', order: number = -1): void {
		this.educationLevelsService
			.getEducationLevelsList(
				{
					name: searchQuery?.data?.term,
					max_order: 'highest_education.order',
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				let educationsLessThanHighestEducation = data.docs;
				if (order !== -1) {
					educationsLessThanHighestEducation = data.docs.filter((education: any) => {
						return (education && education.order) <= order;
					});
				}

				this.fillDropDownOptions(educationsLessThanHighestEducation, 'educationalQualification');
			});
	}

	getCitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCitiesList(
				this.selectedCountryId,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'city');
			});
	}

	getStudyMajorsList(searchQuery: any = ''): void {
		this.studyMajorsService
			.getStudyMajorsList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'fieldOfStudy');
			});
	}

	getUniversitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.universitiesService
				.geUniversitiesList(
					{ name: searchQuery?.data?.term },
					this.selectedCountryId,
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe((data: any) => {
					this.fillDropDownOptions(data.docs, 'universityOrSchool');
				});
		}
	}

	// update cities list on country change
	countryChanged(event: any, educationIndex: number = 0): void {
		this.selectedCountryId = event.id;
		if (this.selectedCountryId) {
			// reset cities and universities
			this.educationFormGroup(educationIndex).controls.city.patchValue([]);
			this.educationFormGroup(educationIndex).controls.university_or_school.patchValue([]);
			this.getCitiesList();
			this.getUniversitiesList();
		}
	}

	countryCleared(educationIndex: number = 0): void {
		this.educationFormGroup(educationIndex).controls.city.patchValue([]);
		this.educationFormGroup(educationIndex).controls.university_or_school.patchValue([]);
		this.getCountriesList();
	}

	// match grade value when grading changed
	gradingChanged(): void {
		this.educationForms.controls.forEach((_, index: number) => {
			if (this.grade.validation) {
				this.grade.validation.max = this.educationFormGroup(index).controls.grading_system.value;
			}
			this.educationFormGroup(index).controls.grade.patchValue(
				this.educationFormGroup(index).controls.grading_system.value,
			);
		});
	}

	generateNewGroup(): FormGroup {
		return new FormGroup({
			country: this.inputsGenerator.generateFormControl(this.country),
			city: this.inputsGenerator.generateFormControl(this.city),
			university_or_school: this.inputsGenerator.generateFormControl(this.universityOrSchool),
			field_of_study: this.inputsGenerator.generateFormControl(this.fieldOfStudy),
			educational_qualification: this.inputsGenerator.generateFormControl(this.educationalQualification),
			grading_system: this.inputsGenerator.generateFormControl(this.gradingSystem),
			grade: this.inputsGenerator.generateFormControl(this.grade),
			start_date: this.inputsGenerator.generateFormControl(this.startDate),
			end_date: this.inputsGenerator.generateFormControl(this.endDate),
			currently_studying: this.inputsGenerator.generateFormControl(this.currentlyStudying),
		});
	}

	initializeForm(): void {
		this.formGroup.addControl('education_information', this.fb.array([this.generateNewGroup()]));
	}

	addNewForm(): void {
		this.educationForms.push(this.generateNewGroup());
		// if default country exists load cities and universities for the default country
		if (this.websiteSettings?.default_values?.jobseeker_country_of_residence) {
			this.countryChanged(
				{ id: this.websiteSettings?.default_values?.jobseeker_country_of_residence._id },
				this.educationForms.length - 1,
			);
		}
	}

	removeEducationFrom(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			'job_seeker.are_you_sure_want_to_remove_education',
		);

		modal.result
			.then(() => {
				this.educationForms.removeAt(index);
			})
			.catch(() => {})
			.finally();
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values?.jobseeker_country_of_residence) {
			this.country.value = websiteSettings.default_values.jobseeker_country_of_residence._id;
			this.country = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_country_of_residence._id,
					value: websiteSettings.default_values.jobseeker_country_of_residence.job_seeker,
				},
				this.country,
			);
			this.selectedCountryId = websiteSettings.default_values.jobseeker_country_of_residence._id;
			this.getCitiesList();
			this.getUniversitiesList();
		}
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}
}
