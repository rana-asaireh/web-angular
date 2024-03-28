import { AfterViewInit, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { CountriesAndCitiesService } from '../../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { UniversitiesService } from '../../../../../admin/dropdown-values/universities/universities.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SchemaGeneratorService } from '../../../services/schema-generator.service';
import { CompleteRegistrationFormService } from '../../../services/complete-registration-form.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { HighestEducation } from '@shared/models/profile.model';
import { ListService } from '../../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES_SECTION_TYPES, GRADES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-education-form',
	templateUrl: './education-form.component.html',
	styleUrls: ['./education-form.component.scss'],
})
export class EducationFormComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() experiencesLevels: ExperienceLevel[] = [];
	@Input() extendedFields: DynamicInput[] = [];
	@Input() educationForm: any;
	@Input() fields: any;
	@Input() index!: number;
	@Input() selectedCountry = '';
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
	@Input() fieldsList = [];
	@Input() educationFormValue: any;

	// form inputs
	@Input() country = this.schemaGeneratorService.generateSchema('country');
	@Input() city = this.schemaGeneratorService.generateSchema('city');
	@Input() universityOrSchool = this.schemaGeneratorService.generateSchema('university_or_school', true);
	@Input() fieldOfStudy = this.schemaGeneratorService.generateSchema('field_of_study', true);
	@Input() educationalQualification = this.schemaGeneratorService.generateSchema('educational_qualification');
	@Input() gradingSystem = this.schemaGeneratorService.generateSchema('grading_system');
	@Input() grade = this.schemaGeneratorService.generateSchema('grade');
	@Input() startDate = this.schemaGeneratorService.generateSchema(
		'start_date',
		true,
		'',
		'',
		{ is_birth_date: true },
		{ max_date: 'now' },
	);
	@Input() endDate = this.schemaGeneratorService.generateSchema(
		'end_date',
		true,
		'',
		'',
		{ is_birth_date: true },
		{ max_date: 'now' },
	);
	@Input() currentlyStudying = this.schemaGeneratorService.generateSchema('currently_studying', false);
	@Input() initialCountry = '';
	selectedCountryId = '';
	selectedEducationQualification = '';

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private universitiesService: UniversitiesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private schemaGeneratorService: SchemaGeneratorService,
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.getCountriesList();
		this.getEducationQualificationsList();
		this.getStudyMajorsList();
		this.fillGradingSystemList();

		if (this.websiteSettings && !this.initialCountry) {
			// set default values
			this.setDefaultValues(this.websiteSettings);
		}
	}

	ngAfterViewInit(): void {
		if (this.grade.validation && this.educationFormValue?.grading_system) {
			this.grade.validation.max = this.educationFormValue?.grading_system;
		}
	}
	onUniversityClear(index: number): void {
		this.getUniversitiesList();

		this.educationFormGroup(index).controls.university_or_school.patchValue(null);
	}
	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		} else if (changes.selectedHighestEducation?.currentValue) {
			// update education qualifications based on highest education
			this.getEducationQualificationsList();
			// TODO:: get highest education value on change to hide university_or_school and field_of_study and later this should be dynamic from backend
			this.selectedEducationQualification = changes.selectedHighestEducation?.currentValue?.value;
			this.educationForms.controls.forEach((_, index: number) => {
				setTimeout(() => {
					this.educationFormGroup(index).controls.educational_qualification.patchValue(null);
					this.getEducationQualificationsList('', changes.selectedHighestEducation?.currentValue.id);
				});
			});
		}

		// get universities for selected country
		if (this.selectedCountry) {
			this.getUniversitiesList('', this.selectedCountry);
		}

		if (changes.city?.currentValue) {
			// copy the city input object so that each education form has its own city object, with its own city options
			this.city = JSON.parse(JSON.stringify(this.city));
		}

		if (changes.universityOrSchool?.currentValue) {
			/* copy the universityOrSchool input object so that each education form has its own universityOrSchool object
			 with its own universityOrSchool options */
			this.universityOrSchool = JSON.parse(JSON.stringify(this.universityOrSchool));
		}

		if (changes.initialCountry?.currentValue) {
			this.countryChanged({ id: this.initialCountry }, this.index);
		}

		if (changes.grade?.currentValue) {
			// copy the grade input object so that each education form has its own grade object, with its own validations
			this.grade = JSON.parse(JSON.stringify(this.grade));
		}
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this.completeRegistrationFormService.fillDropDownOption(list).then((arrayList: any) => {
			this[dropDown].options = arrayList;
		});
	}

	educationFormGroup(index: number): FormGroup {
		return this.educationForms.controls[index] as FormGroup;
	}

	get educationForms(): FormArray {
		return this.formGroup.get('education_information') as FormArray;
	}

	fillGradingSystemList(): void {
		this.fillDropDownOptions(GRADES, 'gradingSystem');
	}

	getCountriesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'country');
			});
	}

	educationQualificationChanged($event: any): void {
		this.selectedEducationQualification = $event.input.options.find((option: any) => {
			return option.key === $event.id;
		})?.job_seeker_value;
		this.updateUniversityAndFieldOfStudyValidation();
	}

	updateUniversityAndFieldOfStudyValidation(): void {
		if (this.selectedEducationQualification === 'High School') {
			this.educationForm.get('university_or_school')?.clearValidators();
			this.educationForm.get('university_or_school')?.patchValue(null);
			this.educationForm.get('university_or_school')?.updateValueAndValidity();
			this.educationForm.get('field_of_study')?.clearValidators();
			this.educationForm.get('field_of_study')?.patchValue(null);
			this.educationForm.get('field_of_study')?.updateValueAndValidity();
		} else {
			this.educationForm.get('university_or_school')?.setValidators(Validators.required);
			this.educationForm.get('university_or_school')?.updateValueAndValidity();
			this.educationForm.get('field_of_study')?.setValidators(Validators.required);
			this.educationForm.get('field_of_study')?.updateValueAndValidity();
		}
	}

	getEducationQualificationsList(searchQuery: any = '', order: number = -1): void {
		if (this?.selectedHighestEducation?.id) {
			order = this.selectedHighestEducation.id;
		}
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{
					name: searchQuery?.data?.term,
					max_order: 'highest_education.order',
					sort: 'order:asc',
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

				// get current selected educations qualifications
				this.selectedEducationQualification = educationsLessThanHighestEducation.find((educationLevel: any) => {
					return educationLevel._id === this.educationForms?.value[this.index]?.educational_qualification;
				})?.job_seeker_value;
				this.fillDropDownOptions(educationsLessThanHighestEducation, 'educationalQualification');
				this.updateUniversityAndFieldOfStudyValidation();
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
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.studyMajors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'fieldOfStudy');
			});
	}

	getUniversitiesList(searchQuery: any = '', country = ''): void {
		if (country) {
			this.universitiesService
				.geUniversitiesList(
					{ name: searchQuery?.data?.term },
					country,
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
			this.educationFormGroup(educationIndex).controls.city?.patchValue(null);
			this.educationFormGroup(educationIndex).controls.university_or_school?.patchValue(null);
			this.getCitiesList();
			this.getUniversitiesList('', this.selectedCountryId);
		}
	}

	countryCleared(educationIndex: number = 0): void {
		this.educationFormGroup(educationIndex).controls.city?.patchValue(null);
		this.educationFormGroup(educationIndex).controls.university_or_school?.patchValue(null);
		this.universityOrSchool.options = [];
		this.city.options = [];
		this.getCountriesList();
	}

	// match grade value when grading changed
	gradingChanged(): void {
		if (this.grade.validation) {
			this.grade.validation.max = this.educationForm.controls.grading_system?.value;
		}
		this.educationForm.controls.grade.patchValue(this.educationForm.controls.grading_system.value);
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
			this.countryChanged({ id: websiteSettings.default_values.jobseeker_country_of_residence._id }, this.index);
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
	getInputData(field: DynamicInput): DynamicInput {
		field.value = this.educationFormValue?.[field.key];
		field.answer = this.educationFormValue?.[field.key];
		return field;
	}
}
