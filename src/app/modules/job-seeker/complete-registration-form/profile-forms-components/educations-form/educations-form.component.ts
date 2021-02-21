import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { Country } from '@shared/models/countries-and-cities.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EducationLevelsService } from '../../../../admin/dropdown-values/education-levels/education-levels.service';
import { UniversitiesService } from '../../../../admin/dropdown-values/universities/universities.service';
import { University } from '@shared/models/universities.model';
import { GRADES } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { EducationLevel } from '@shared/models/education-levels.model';
import { StudyMajor } from '@shared/models/study-majors.model';
import { StudyMajorsService } from '../../../../admin/dropdown-values/study-majors/study-majors.service';
import { generateDateObject } from '@shared/utilities/dates';
// import { SchemaGeneratorService } from '../../services/schema-generator.service';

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
	educationsList: any = [];
	fieldsList = [];
	selectedCountryId = '';

	country: InputBase<string> = new Dropdown({
		key: 'country',
		value: '',
		label: 'job_seeker.country',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		value: '',
		label: 'job_seeker.city',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	universityOrSchool: InputBase<string> = new Dropdown({
		key: 'university_or_school',
		value: '',
		label: 'job_seeker.university_or_school',
		placeholder: 'job_seeker.university_or_school',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	fieldOfStudy: InputBase<string> = new Dropdown({
		key: 'field_of_study',
		value: '',
		label: 'job_seeker.field_of_study',
		placeholder: 'job_seeker.enter_field_of_study',
		validation: {
			required: true,
		},
	});
	educationalQualification: InputBase<string> = new Dropdown({
		key: 'educational_qualification',
		value: '',
		label: 'job_seeker.educational_qualification',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	gradingSystem: InputBase<string> = new Dropdown({
		key: 'grading_system',
		value: '',
		label: 'job_seeker.grading_system',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	grade: InputBase<string> = new TextBox({
		key: 'grade',
		value: '',
		label: 'job_seeker.grade',
		placeholder: 'job_seeker.enter_your_grade',
		validation: {
			required: true,
		},
	});
	startDate: InputBase<string> = new Datepicker({
		key: 'start_date',
		value: '',
		label: 'job_seeker.start_date',
		placeholder: 'job_seeker.select',
		validation: {
			required: true,
		},
	});
	endDate: InputBase<string> = new Datepicker({
		key: 'end_date',
		value: '',
		label: 'job_seeker.end_date',
		placeholder: 'job_seeker.select',
		validation: {
			required: true,
		},
	});
	currentlyStudying: InputBase<boolean> = new Checkbox({
		key: 'currently_studying',
		value: false,
		label: 'job_seeker.currently_studying',
		config: {
			hideTopLabel: true,
		},
	});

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
	) // private schemaGeneratorService: SchemaGeneratorService
	{}

	ngOnInit(): void {
		// this.initializeForm();
		this.getCountriesList();
		this.getEducationQualificationsList();
		this.fillGradingSystemList();
		this.getStudyMajorsList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		console.log(changes.fields.currentValue);
		// fill fields from the api
		if (changes.fields.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}

		console.log(changes?.sectionFormData?.currentValue);

		this.initializeForm();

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
				if (item.country) {
					this.countryChanged({ id: item.country?._id });
					this.country.options?.push({
						id: this.country?.options.length,
						key: item.country?._id,
						value: item.country?.name,
					});
				}

				if (item.city) {
					this.city.options?.push({
						id: this.city?.options.length,
						key: item.city?._id,
						value: item.city?.name,
					});
				}

				if (item.field_of_study) {
					this.fieldOfStudy.options?.push({
						id: this.fieldOfStudy?.options.length,
						key: item.field_of_study?._id,
						value: item.field_of_study?.name,
					});
				}

				if (item.educational_qualification) {
					this.educationalQualification.options?.push({
						id: this.educationalQualification?.options.length,
						key: item.educational_qualification?._id,
						value: item.educational_qualification?.name,
					});
				}

				if (item.university_or_school) {
					this.universityOrSchool.options?.push({
						id: this.universityOrSchool?.options.length,
						key: item.university_or_school?._id,
						value: item.university_or_school?.name,
					});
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
			});

			this.ref.detectChanges();
			this.educationForms.patchValue(this.educationsList);
		}
		// If no already saved data
		// this.ref.detectChanges();
		// if (!changes?.sectionFormData?.currentValue) {
		// 	this.addNewForm();
		// } else {
		//
		//
		// }
	}

	// get educationForms group control
	get educationForms(): FormArray {
		return this.formGroup.get('education_information') as FormArray;
	}

	educationFormGroup(index: number): FormGroup {
		return this.educationForms.controls[index] as FormGroup;
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillCountriesList(data.docs);
			});
	}

	getEducationQualificationsList(searchQuery: any = ''): void {
		this.educationLevelsService
			.getEducationLevelsList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillQualificationsLevelsList(data.docs);
			});
	}

	getCitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCitiesList(this.selectedCountryId, { name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillCitiesList(data.docs);
			});
	}

	getStudyMajorsList(searchQuery: any = ''): void {
		this.studyMajorsService
			.getStudyMajorsList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillStudyMajorsList(data.docs);
			});
	}

	fillQualificationsLevelsList(sectorsList: EducationLevel[]): void {
		this.educationalQualification.options = sectorsList.map((educationalQualification, index) => {
			return {
				id: index,
				key: educationalQualification._id,
				value: educationalQualification.name,
			};
		});
	}

	fillCountriesList(countriesList: Country[]): void {
		this.country.options = countriesList.map((country, index) => {
			return {
				id: index,
				key: country._id,
				value: country.name,
			};
		});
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

	fillCitiesList(citiesList: any[]): void {
		this.city.options = citiesList.map((city, index) => {
			return {
				id: index,
				key: city._id,
				value: city.name,
			};
		});
	}

	fillStudyMajorsList(studyMajorsList: StudyMajor[]): void {
		this.fieldOfStudy.options = studyMajorsList.map((studyMajor, index) => {
			return {
				id: index,
				key: studyMajor._id,
				value: studyMajor.name,
			};
		});
	}

	getUniversitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.universitiesService
				.geUniversitiesList({ name: searchQuery?.data?.term }, this.selectedCountryId, 'jobseeker')
				.subscribe((data: any) => {
					this.fillUniversitiesList(data.docs);
				});
		}
	}

	fillUniversitiesList(universitiesList: University[]): void {
		this.universityOrSchool.options = universitiesList.map((university, index) => {
			return {
				id: index,
				key: university._id,
				value: university.name,
			};
		});
	}

	// update cities list on country change
	countryChanged(event: any): void {
		this.selectedCountryId = event.id;
		if (this.selectedCountryId) {
			this.getCitiesList();
			this.getUniversitiesList();
		}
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

	currentlyStudyingUpdated(index: number): void {
		console.log(this.educationFormGroup(index).controls.end_date);

		if (this.educationFormGroup(index).controls.currently_studying.value) {
			this.educationFormGroup(index).controls.end_date.patchValue({
				year: new Date().getFullYear(),
				month: new Date().getMonth() + 1,
				day: new Date().getDay(),
			});
		}
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
