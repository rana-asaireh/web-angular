import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Level, OrgStructure, Unit } from '@shared/models/org-structure';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { AdminsList } from '@shared/models/admin.model';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { JobPostField } from '@shared/models/job-post.model';
import { BenefitsService } from 'src/app/modules/admin/dropdown-values/benifts/benefits.service';
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ExperienceLevelsService } from 'src/app/modules/admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from 'src/app/modules/admin/dropdown-values/functional-area/functional-areas.service';
import { GendersService } from 'src/app/modules/admin/dropdown-values/genders/genders.service';
import { LanguagesService } from 'src/app/modules/admin/dropdown-values/languages/languages.service';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { MaritalStatusesService } from 'src/app/modules/admin/dropdown-values/marital-status/marital-statuses.service';
import { SectorsService } from 'src/app/modules/admin/dropdown-values/sectors/sectors.service';
import { SkillsService } from 'src/app/modules/admin/dropdown-values/skills/skills.service';
import { VisaStatusesService } from 'src/app/modules/admin/dropdown-values/visa-status/visa-statuses.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { apiPaths } from '@shared/api-paths';
import { JobPostSubmitService } from '../job-post-submit/job-post-submit.service';
import { Role, User } from '@shared/models/user.model';
import { JobPostFieldService } from './job-post-field/job-post-field.service';
import { Country } from '@shared/models/countries-and-cities.model';
import { ScaleLevel } from '@shared/models/salary-scale';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';

@Component({
	selector: 'hyr-job-post-submit-form',
	templateUrl: './job-post-submit-form.component.html',
	styleUrls: ['./job-post-submit-form.component.scss'],
})
export class JobPostSubmitFormComponent implements OnInit, OnChanges {
	@Input() isFullDetails = false;
	@Input() formInitialValue: any = null;
	@Input() orgStructureList: OrgStructure[] = [];
	@Input() adminList: AdminsList | null = null;
	@Input() recruitersList: AdminsList | null = null;
	@Input() salaryScaleLevels: ScaleLevel[] = [];

	@Input() form: FormGroup = new FormGroup({});
	title: InputBase<string> = new TextBox({
		key: 'title',
		label: 'man_power_plan.job_title',
		validation: { required: true },
	});
	orgStructure: InputBase<string> = new Dropdown({
		key: 'orgStructure',
		label: 'man_power_plan.org_structure',
		validation: { required: true },
	});
	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
	});
	recruiters: InputBase<string> = new Dropdown({
		key: 'recruiters',
		label: '',
		config: {
			hideTopLabel: true,
			multiple: true,
		},
	});
	numberOfVacancies: InputBase<number> = new TextBox({
		key: 'numberOfVacancies',
		type: 'number',
		label: 'man_power_plan.number_of_vacancies',
		validation: { required: true },
		config: {},
	});
	budgeted: InputBase<string | boolean> = new Radio({
		key: 'budgeted',
		value: false,
		label: 'man_power_plan.budgeted.',
		config: {
			values: [
				{ value: true, label: 'yes' },
				{ value: false, label: 'no' },
			],
		},
		validation: { required: true },
	});
	orgStructureLevelSchemas: Dropdown<{}>[] = [];
	selectedOrgStructure: OrgStructure | null = null;
	orgStructureLevelApproverSchemas: Dropdown<{}>[] = [];
	orgStructureLevelHiringManagersSchemas: any[] = [];

	extraDetailsFields: JobPostField[] = [
		{
			key: 'jobType',
			label: 'job_type',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadJobTypes(event.data.term);
			},
			dropdownChanged: (event: any) => {
				this.loadJobTypes(event.id);
			},
			validation: { required: true },
		},
		{
			key: 'jobStartDate',
			label: 'job_start_date',
			classes: 'col-3 mt-3',
			validation: {
				required: true,
				custom: {
					to: (control: AbstractControl) => {
						if (new Date(control.value) < new Date(this.form.get('jobExpiryDate')?.value)) {
							return {
								lessThanExpiryDate: true,
							};
						}
						return null;
					},
				},
			},
		},
		{
			key: 'jobExpiryDate',
			label: 'job_expiry_date',
			classes: 'col-3 mt-3',
			validation: {
				required: true,
			},
		},
		{
			key: 'countryOfTheJob',
			label: 'country_of_the_job',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries('countryOfTheJob', event.data.term);
			},
			dropdownChanged: (event: any) => {
				// here we need to load cities for selected country
				this.selectedCountry = event.id;
				this.loadCountryCities();
			},
			validation: { required: true },
		},
		{
			key: 'cityOfTheJob',
			label: 'city_of_the_job',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadCountryCities(event.data.term);
			},
			// its important to define options here so the field take it when you edit on it
			options: [],
			validation: { required: true },
		},
		{
			key: 'sector',
			label: 'sector',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadSectors(event.data.term);
			},
			validation: { required: true },
		},
		{
			key: 'functionalArea',
			label: 'functional_area',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadFunctionalArea(event.data.term);
			},
			options: [],
			validation: { required: true },
		},
		{
			key: 'minimumEducation',
			label: 'minimum_education',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadMinimumEducation(event.data.term);
			},
			validation: { required: true },
		},
		{
			groupLabel: 'years_of_experience',
			groupClasses: 'col-3 mt-3',
			children: [
				{
					classes: 'col-6',
					key: 'yearsOfExperienceFrom',
					placeHolder: 'years_of_experience_from',
					validation: { required: true, min: 1 },
				},
				{
					classes: 'col-6',
					key: 'yearsOfExperienceTo',
					placeHolder: 'years_of_experience_to',
					validation: { required: true, min: 1 },
				},
			],
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'experienceLevel',
			label: 'experience_level',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadExperienceLevels(event.data.term);
			},
			validation: { required: true },
		},
		{
			groupLabel: 'expected_monthly_salary',
			groupClasses: 'col-3 mt-3',
			children: [
				{
					classes: 'col-6',
					key: 'expectedMonthlySalaryFrom',
					placeHolder: 'expected_monthly_salary_from',
					validation: { required: true, min: 1 },
				},
				{
					classes: 'col-6',
					key: 'expectedMonthlySalaryTo',
					placeHolder: 'expected_monthly_salary_to',
					validation: { required: true, min: 1 },
				},
			],
		},
		{
			groupLabel: 'joining_date',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'joiningDate', placeHolder: 'joining_date' },
				{ classes: 'col-6 d-flex align-items-center', key: 'immediately' },
			],
			disabled: false,
		},
		{
			classes: 'col-12 mt-3',
			key: 'skills',
			label: 'skills',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadSkills(event.data.term);
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},

		{
			classes: 'col-6 mt-3',
			key: 'languagesKnown',
			label: 'languages_known',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadLanguages(event.data.term);
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'visaStatus',
			label: 'visa_status',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadVisaStatus(event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'nationalities',
			label: 'nationalities',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries('nationalities', event.data.term);
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'drivingLicense',
			label: 'driving_license',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'country',
			label: 'country',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries('country', event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'gender',
			label: 'gender',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadGender(event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'martialStatus',
			label: 'martial_status',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadMartialStatuses(event.data.term);
			},
			validation: { required: true },
		},
	];
	internalHiringFields: JobPostField[] = [
		{
			classes: 'col-12 mt-3',
			key: 'internalHiring',
			label: '',
			values: [
				{
					value: true,
					label: 'yes',
				},
				{
					value: false,
					label: 'no',
				},
			],
		},
	];
	// assessmentTestForCandidatesFields: JobPostField[] = [
	// 	{
	// 		classes: 'col-6 mt-3',
	// 		key: 'assessmentTestForCandidatesFlag',
	// 		label: 'assessment_test_for_candidates',
	// 		configs: {
	// 			hideTopLabel: true,
	// 			values: [
	// 				{
	// 					value: true,
	// 					label: 'yes',
	// 				},
	// 				{
	// 					value: false,
	// 					label: 'no',
	// 				},
	// 			],
	// 		},
	// 	},
	// 	{
	// 		classes: 'col-6 mt-3',
	// 		key: 'assessmentTestForCandidates',
	// 		label: '',
	// 		// its important to define options here so the field take it when you edit on it
	// 		options: [],
	// 		dropDownSearch: (/* event: any */) => {
	// 			this.loadAssessmentTestForCandidates(/* event.data.term */);
	// 		},
	// 		configs: {
	// 			multiple: true,
	// 			hideTopLabel: true,
	// 			values: [
	// 				{
	// 					value: true,
	// 					label: 'yes',
	// 				},
	// 				{
	// 					value: false,
	// 					label: 'no',
	// 				},
	// 			],
	// 		},
	// 	},
	// ];
	countries: Country[] = [];
	selectedCountry = '';
	benefitsCheckBoxes: Checkbox[] = [];
	selectionCriteria: JobPostField[] = [
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantLocation',
			configs: {
				hideTopLabel: true,
			},
		},
		// {
		// 	classes: 'col-3 mt-3',
		// 	key: 'criteriaAge',
		// 	configs: {
		// 		hideTopLabel: true,
		// 	},
		// },
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantCity',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaYearOfExperience',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantNationality',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaExperienceLevel',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaGender',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaLanguage',
			configs: {
				hideTopLabel: true,
			},
		},
	];
	dropdownValuesLoaded = false;
	salaryScaleLevelsSchemas: any[] = [];
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private fullNamePipe: FullNamePipe,
		public jobPostSubmitService: JobPostSubmitService,
		private ref: ChangeDetectorRef,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private experienceLevelsService: ExperienceLevelsService,
		private skillsService: SkillsService,
		private languagesService: LanguagesService,
		private visaStatusesService: VisaStatusesService,
		private gendersService: GendersService,
		private martialStatusService: MaritalStatusesService,
		private benefitsService: BenefitsService,
		private inputsGeneratorService: InputsGeneratorService,
		private listService: ListService,
		private formBuilder: FormBuilder,
		private jobPostFieldService: JobPostFieldService,
	) {}

	ngOnInit(): void {
		this.form.addControl('orgStructure', this.inputsGenerator.generateFormControl(this.orgStructure));
		this.form.addControl('title', this.inputsGenerator.generateFormControl(this.title));
		this.form.addControl('recruiters', this.inputsGenerator.generateFormControl(this.recruiters));
		this.form.addControl('numberOfVacancies', this.inputsGenerator.generateFormControl(this.numberOfVacancies));
		this.form.addControl('budgeted', this.inputsGenerator.generateFormControl(this.budgeted));
		// in full details mode
		this.form.addControl('jobDescription', new FormControl(''));
		this.form.addControl('jobRequirements', new FormControl(''));

		if (this.orgStructureList) {
			this.orgStructure.options = this.orgStructureList.map((orgStructure, index) => {
				return {
					key: orgStructure._id,
					value: orgStructure.name,
					id: index,
				};
			});
		}
		if (this.isFullDetails) {
			this.loadFullDetailsDropdownValues();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.orgStructureList?.currentValue && this.orgStructureList) {
			this.orgStructure.options = this.orgStructureList.map((orgStructure, index) => {
				return {
					key: orgStructure._id,
					value: orgStructure.name,
					id: index,
				};
			});
		}
		if (changes.formInitialValue?.currentValue) {
			if (this.formInitialValue.orgStructure && this.adminList?.docs?.length) {
				this.form.get('orgStructure')?.setValue(this.formInitialValue.orgStructure);
				this.ref.detectChanges();
				this.onOrgStructureChange({ id: this.formInitialValue.orgStructure });
				this.ref.detectChanges();
			}
			this.form.patchValue(this.formInitialValue);
			this.selectedOrgStructure?.levels.forEach(level => {
				this.onOrgStructureLevelUnitSelected(level, true);
			});

			[...this.jobPostFieldService.dropdownFields, ...this.jobPostFieldService.tagsFields].forEach(fieldName => {
				const fieldObject = this.extraDetailsFields.find(field => field.key === fieldName);
				if (fieldObject) {
					this.checkIfOptionsContainItem(fieldObject.options || [], fieldName);
				}
			});
			if (this.formInitialValue.immediately) {
				this.form.get('immediately')?.setValue(true);
				const joiningDate = this.extraDetailsFields.find(field => {
					return field.groupLabel === 'joining_date';
				});
				if (joiningDate) {
					joiningDate.disabled = true;
					this.form.controls.joiningDate.disable();
				}
			}
		}
		if (changes.recruitersList?.currentValue) {
			this.setRecruitersInDropdown();
		}
		if (changes.isFullDetails?.currentValue) {
			this.loadFullDetailsDropdownValues();
		}
		if (changes.salaryScaleLevels?.currentValue?.length) {
			// add salaryScaleLevels
			this.addSalaryScaleLevels(changes.salaryScaleLevels.currentValue);
		}
	}

	loadFullDetailsDropdownValues(): void {
		// make sure to load them one time only
		if (!this.dropdownValuesLoaded) {
			this.dropdownValuesLoaded = true;
			this.loadCountries('countryOfTheJob');
			this.loadCountries('country');
			this.loadCountries('nationalities');
			this.loadSectors();
			this.loadFunctionalArea();
			this.loadExperienceLevels();
			this.loadSkills();
			this.loadLanguages();
			this.loadVisaStatus();
			this.loadGender();
			this.loadMartialStatuses();
			this.loadAssessmentTestForCandidates();
			this.loadBenefits();
			this.loadJobTypes();
			this.loadMinimumEducation();
		}
	}

	onOrgStructureChange(event: { id: string; input?: Input }): void {
		this.selectedOrgStructure =
			this.orgStructureList.find(orgStructure => {
				return orgStructure._id === event.id;
			}) || null;
		this.addLevelsFormGroup();
		if (this.jobPostSubmitService.canEditApprovers) {
			this.addLevelApproversFormGroup();
		}
		if (this.jobPostSubmitService.canEditHiringManagers) {
			this.addLevelHiringManagersFormGroup();
		}
	}

	addLevelsFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevel controls
			this.form.removeControl('orgStructureLevels');
			// add level controls from the new selected ogr structure
			this.orgStructureLevelSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach((level, index) => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
					label: level.name,
					// only the first level is required
					validation: {
						required: index === 0,
					},
					// show units for the first level only, other levels' units will be shown based on the parent level selection
					options:
						index === 0
							? (level.units as Array<Unit>).map((unit, unitIndex) => {
									return {
										id: unitIndex,
										key: unit._id || '',
										value: unit.name || '',
									};
							  })
							: [],
				});
				this.orgStructureLevelSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevels', levelsFormControlsGroup);
		}
	}

	addLevelApproversFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevelApprovers controls
			this.form.removeControl('orgStructureLevelApprovers');
			// add Approvers controls from the new selected ogr structure
			this.orgStructureLevelApproverSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level),
					label: '',
					config: {
						multiple: true,
						hideTopLabel: true,
					},
					// here we need to filter approvers dropdown to show the selected
					options: this.adminList?.docs.map((admin, adminIndex) => {
						return {
							id: adminIndex,
							key: admin._id,
							value: this.fullNamePipe.transform(admin as any),
						};
					}),
				});
				this.orgStructureLevelApproverSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevelApprovers', levelsFormControlsGroup);
		}
	}
	addLevelHiringManagersFormGroup(): void {
		if (this.selectedOrgStructure) {
			// delete all orgStructureLevelHiringManagers controls
			this.form.removeControl('orgStructureLevelHiringManagers');
			// add HiringManagers controls from the new selected ogr structure
			this.orgStructureLevelHiringManagersSchemas = [];
			const formGroup = {};
			this.selectedOrgStructure.levels.forEach(level => {
				const schema = new Dropdown({
					key: this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level),
					label: '',
					config: {
						multiple: true,
						hideTopLabel: true,
					},
					// here we need to filter approvers dropdown to show the selected
					options: this.adminList?.docs.map((admin, adminIndex) => {
						return {
							id: adminIndex,
							key: admin._id,
							value: this.fullNamePipe.transform(admin as any),
						};
					}),
				});
				this.orgStructureLevelHiringManagersSchemas.push(schema);
				formGroup[
					this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level)
				] = this.inputsGenerator.generateFormControl(schema);
			});
			const levelsFormControlsGroup = this.fb.group(formGroup);
			this.form.addControl('orgStructureLevelHiringManagers', levelsFormControlsGroup);
		}
	}
	get orgStructureLevelControlLevels(): FormGroup {
		return this.form.controls.orgStructureLevels as FormGroup;
	}

	get orgStructureLevelControlLevelApprover(): FormGroup {
		return this.form.controls.orgStructureLevelApprovers as FormGroup;
	}

	get orgStructureLevelHiringManagers(): FormGroup {
		return this.form.controls.orgStructureLevelHiringManagers as FormGroup;
	}

	onOrgStructureLevelUnitSelected(level: Level, firstCall?: boolean): void {
		// here we need to set the selected approver in the approvers list in the corresponding level
		const selectedUnitId = this.orgStructureLevelControlLevels.get(
			this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level),
		)?.value;
		const selectedUnit = (level.units as Array<Unit>).find(unit => {
			return unit._id === selectedUnitId;
		});
		if (selectedUnit) {
			this.orgStructureLevelControlLevelApprover
				?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level))
				?.setValue((selectedUnit?.approvers as Array<User>)?.map((approver: any) => approver._id));
			this.filterApproverOptions(selectedUnit, level);

			this.orgStructureLevelHiringManagers
				?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level))
				?.setValue((selectedUnit?.hiring_managers as Array<User>)?.map((approver: any) => approver._id));
			this.filterHiringMgrOptions(selectedUnit, level);

			if (this.selectedOrgStructure) {
				// for the next level, only show units that selectedUnit is its parent
				const nextLevelIndex = this.selectedOrgStructure.levels.indexOf(level) + 1;
				const nextLevel = this.selectedOrgStructure.levels[nextLevelIndex];
				if (nextLevel) {
					// get next level schema
					const schema = this.orgStructureLevelSchemas.find(item => {
						return (
							item.key === this.jobPostSubmitService.getLevelControlName('orgStructureLevels', nextLevel)
						);
					});
					if (!firstCall) {
						const control = this.orgStructureLevelControlLevels.get(
							this.jobPostSubmitService.getLevelControlName('orgStructureLevels', nextLevel),
						);
						control?.reset();
						this.onOrgStructureLevelUnitRemoved(nextLevel, nextLevelIndex);
					}
					if (schema) {
						schema.options?.splice(0, schema.options?.length);
						nextLevel.units.forEach((un, index) => {
							if (un.parent === selectedUnitId) {
								schema.options?.push({
									id: index,
									key: un._id || '',
									value: un.name || '',
								});
							}
						});
					}
				}
			}
		}
	}

	onOrgStructureLevelUnitRemoved(level: Level, index: number): void {
		if (this.selectedOrgStructure) {
			// remove the options for the lower levels
			for (let i = index + 1; i < this.orgStructureLevelSchemas.length; i++) {
				this.orgStructureLevelSchemas[i].options = [];
				const control = this.orgStructureLevelControlLevels.get(
					this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevels',
						this.selectedOrgStructure.levels[i],
					),
				);
				control?.reset();
			}
		}

		const approverSchema = this.orgStructureLevelApproverSchemas.find(approverSchemaItem => {
			return (
				approverSchemaItem.key ===
				this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level)
			);
		});
		if (approverSchema) {
			approverSchema.options?.splice(
				0,
				approverSchema.options.length,
				...(this.adminList?.docs.map((admin, adminIndex) => {
					return {
						id: adminIndex,
						key: admin._id,
						value: this.fullNamePipe.transform(admin as any),
					};
				}) || []),
			);
		}
		const hiringMgrSchema = this.orgStructureLevelHiringManagersSchemas.find(hiringMgrSchemaItem => {
			return (
				hiringMgrSchemaItem.key ===
				this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level)
			);
		});
		if (hiringMgrSchema) {
			hiringMgrSchema.options.splice(
				0,
				hiringMgrSchema.options.length,
				...(this.adminList?.docs.map((admin, adminIndex) => {
					return {
						id: adminIndex,
						key: admin._id,
						value: this.fullNamePipe.transform(admin as any),
					};
				}) || []),
			);
		}
	}

	filterApproverOptions(unit: Unit, level: Level): void {
		const approverSchema = this.orgStructureLevelApproverSchemas.find(approverSchemaItem => {
			return (
				approverSchemaItem.key ===
				this.jobPostSubmitService.getLevelControlName('orgStructureLevelApprovers', level)
			);
		});
		if (approverSchema && this.adminList?.docs) {
			approverSchema.options?.splice(0, approverSchema.options.length);
			this.adminList?.docs.forEach((admin, index) => {
				const approver = unit.approvers?.find(approv => {
					return approv._id === admin._id;
				});
				if (approver) {
					approverSchema.options?.push({
						id: index,
						key: admin._id,
						value: this.fullNamePipe.transform(admin as any),
					});
				}
			});
		}
	}

	filterHiringMgrOptions(unit: Unit, level: Level): void {
		const hiringMgrSchema = this.orgStructureLevelHiringManagersSchemas.find(hiringMgrSchemaItem => {
			return (
				hiringMgrSchemaItem.key ===
				this.jobPostSubmitService.getLevelControlName('orgStructureLevelHiringManagers', level)
			);
		});
		if (hiringMgrSchema && this.adminList?.docs) {
			hiringMgrSchema.options.splice(0, hiringMgrSchema.options.length);

			this.adminList?.docs.forEach((admin, index) => {
				const hiringMgr = unit.hiring_managers?.find(manager => {
					return manager._id === admin._id;
				});
				if (hiringMgr) {
					hiringMgrSchema.options.push({
						id: index,
						key: admin._id,
						value: this.fullNamePipe.transform(admin as any),
					});
				}
			});
		}
	}

	getLevelSelectedUint(level: Level): any {
		return this.form
			.get('orgStructureLevels')
			?.get(this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level))?.value;
	}

	getLevelSelectedUnitHiringManagers(level: Level): string {
		const selectedUnitId = this.getLevelSelectedUint(level);
		if (selectedUnitId) {
			const unit = (level.units as Array<Unit>).find(u => {
				return u._id === selectedUnitId;
			});
			return ((unit?.hiring_managers as Array<User>) || [])
				.map(approver => {
					return this.fullNamePipe.transform(approver);
				})
				.join(',');
		}
		return '';
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.form.get('salaryScaleLevels') as FormGroup;
	}

	addSalaryScaleLevels(salaryScaleLevels: ScaleLevel[]): void {
		// delete all salaryScaleLevel controls
		this.form.removeControl('salaryScaleLevels');
		// add Approvers controls from the new selected ogr structure
		this.salaryScaleLevelsSchemas = [];
		const formGroup = {};

		salaryScaleLevels.forEach((level, index) => {
			const salaryScaleLevelKey = this.jobPostSubmitService.getLevelControlName(
				'salaryScaleLevels',
				level as SalaryScaleLevel,
			);
			const schema = new Dropdown({
				key: salaryScaleLevelKey,
				label: '',
				config: {
					hideTopLabel: true,
				},
				validation: {
					required: !index,
				},
				// here we need to filter approvers dropdown to show the selected
				options: level.units?.map((unit, unitIndex) => {
					return {
						id: unitIndex,
						key: unit._id,
						value: unit.name,
					};
				}),
			});
			this.salaryScaleLevelsSchemas.push(schema);
			formGroup[salaryScaleLevelKey] = this.inputsGenerator.generateFormControl(schema);
		});
		const levelsFormControlsGroup = this.fb.group(formGroup);
		this.form.addControl('salaryScaleLevels', levelsFormControlsGroup);
	}

	onSubmit(): void {}

	setRecruitersInDropdown(): void {
		this.recruiters.options = this.recruitersList?.docs
			.filter(recruiter => {
				return (recruiter.roles as Role[]).some((role: Role) => role.name === 'Recruiter');
			})
			.map((recruiter, index) => {
				return {
					key: recruiter._id,
					id: index,
					value: this.fullNamePipe.transform(recruiter as any),
				};
			});
	}

	loadCountries(fieldName: string, term?: string): void {
		if (!term && this.countries.length) {
			this.populateDropdownValues({ docs: this.countries.slice() }, fieldName);
		} else {
			this.countriesAndCitiesService
				.getCountriesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
				.subscribe(response => {
					this.populateDropdownValues(response, fieldName);
				});
		}
	}

	loadCountryCities(term?: string): void {
		if (this.selectedCountry) {
			this.countriesAndCitiesService
				.getCitiesList(this.selectedCountry, { name: term || '' }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
				.subscribe(response => {
					this.populateDropdownValues(response, 'cityOfTheJob');
				});
		} else {
			this.populateDropdownValues({ docs: [] }, 'cityOfTheJob');
		}
	}
	loadSectors(term?: string): void {
		this.sectorsService
			.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'sector');
			});
	}
	loadFunctionalArea(term?: string): void {
		this.functionalAreasService
			.getFunctionalAreasList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'functionalArea');
			});
	}
	loadExperienceLevels(term?: string): void {
		this.experienceLevelsService
			.getExperienceLevelsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'experienceLevel');
			});
	}
	loadSkills(term?: string): void {
		this.skillsService.getSkillsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST).subscribe(response => {
			this.populateDropdownValues(response, 'skills');
		});
	}
	loadGender(term?: string): void {
		this.gendersService
			.getGendersList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'gender');
			});
	}
	loadLanguages(term?: string): void {
		this.languagesService
			.getLanguagesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'languagesKnown');
			});
	}
	loadVisaStatus(term?: string): void {
		this.visaStatusesService
			.getVisaStatusesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'visaStatus');
			});
	}
	loadMartialStatuses(term?: string): void {
		this.martialStatusService
			.getMaritalStatusesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'martialStatus');
			});
	}
	loadJobTypes(term?: string): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.jobTypes, { name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'jobType');
			});
	}
	loadMinimumEducation(term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.populateDropdownValues(response, 'minimumEducation');
			});
	}
	loadAssessmentTestForCandidates(/* term?: string */): void {
		// TODO: Load Assessment Test For Candidates
	}

	loadBenefits(term?: string): void {
		this.benefitsService
			.getBenefitsList(
				{
					name: term,
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				const benefitsControls: {
					[key: string]: FormControl;
				} = {};
				response.docs.forEach((benefit, index) => {
					this.benefitsCheckBoxes.push(
						new Checkbox({
							key: benefit._id,
							label: `${benefit.job_post}`,
							value: false,
							config: {
								hideTopLabel: true,
								isCard: true,
								withImage: true,
								image: benefit.icon,
								classes: 'benefit-box',
							},
						}),
					);
					benefitsControls[benefit._id] = this.inputsGeneratorService.generateFormControl(
						this.benefitsCheckBoxes[index],
					);
					if (
						this.formInitialValue?.benefitsFormGroup &&
						this.formInitialValue?.benefitsFormGroup[benefit._id]
					) {
						benefitsControls[benefit._id].setValue(this.formInitialValue?.benefitsFormGroup[benefit._id]);
					}
				});
				this.form.addControl(
					'benefitsFormGroup',
					this.formBuilder.group(benefitsControls, {
						validators: [this.benefitsValidator],
					}),
				);
			});
	}

	benefitsValidator(group: FormGroup): ValidationErrors | null {
		const anySelected = Object.keys(group.controls).some(controlKey => {
			return group.controls[controlKey].value;
		});
		if (!anySelected) {
			return {
				required: true,
			};
		}
		return null;
	}

	get benefitsFormGroup(): FormGroup {
		return this.form.controls.benefitsFormGroup as FormGroup;
	}

	populateDropdownValues(response: any, fieldName: string): void {
		const fieldIndex = this.extraDetailsFields.findIndex(field => {
			return field.key === fieldName;
		});
		if (fieldIndex >= 0 && this.extraDetailsFields[fieldIndex].options && response.docs.length) {
			// i have to use splice to maintain options array reference
			this.extraDetailsFields[fieldIndex].options?.splice(
				0,
				this.extraDetailsFields[fieldIndex].options?.length || 0,
				...response.docs.map((fieldObject: any, index: number) => {
					return {
						id: index,
						key: fieldObject._id,
						value: fieldObject.job_post,
					};
				}),
			);

			this.checkIfOptionsContainItem(this.extraDetailsFields[fieldIndex].options || [], fieldName);
		}
	}

	// here we need to check if the form field has value, and make sure the item is exist on options, else we need to add it
	checkIfOptionsContainItem(options: any[], fieldName: string): void {
		const fieldValue = this.form.value[fieldName];
		if (fieldValue && this.formInitialValue && this.formInitialValue[fieldName + 'Item']) {
			if (!options.find(item => fieldValue === item.key)) {
				if (Array.isArray(fieldValue)) {
					options.splice(
						options.length,
						0,
						...this.formInitialValue[fieldName + 'Item'].map((fieldObject: any, index: number) => {
							return {
								id: index,
								key: fieldObject._id,
								value: fieldObject.job_post,
							};
						}),
					);
				} else {
					options.splice(
						options.length,
						0,
						...[this.formInitialValue[fieldName + 'Item']].map((fieldObject: any, index: number) => {
							return {
								id: index,
								key: fieldObject._id,
								value: fieldObject.job_post,
							};
						}),
					);
				}
			}
		}
	}

	dropdownChanged(event: any, field: JobPostField): void {
		if (typeof field.dropdownChanged === 'function') {
			field.dropdownChanged(event);
		}
	}
	dropDownSearch(event: any, field: JobPostField): void {
		if (typeof field.dropDownSearch === 'function') {
			field.dropDownSearch(event);
		}
	}

	jobDescriptionChanged(event: string): void {
		this.jobDescription.setValue(event);
	}

	checkboxUpdated(event: any, field: JobPostField): void {
		if (field.groupLabel === 'joining_date') {
			if (event.control.value) {
				field.disabled = true;
				this.form.controls.joiningDate.disable();
			} else {
				field.disabled = false;
				this.form.controls.joiningDate.enable();
			}
		}
	}

	get jobDescription(): AbstractControl {
		return this.form.controls.jobDescription;
	}

	jobRequirementsChanged(event: string): void {
		this.jobRequirements.setValue(event);
	}
	get jobRequirements(): AbstractControl {
		return this.form.controls.jobRequirements;
	}

	get orgStructureControl(): AbstractControl {
		return this.form.controls.orgStructure;
	}
}
