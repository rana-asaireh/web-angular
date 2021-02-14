import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SectorsService } from '../../../../admin/dropdown-values/sectors/sectors.service';
import { Sector } from '@shared/models/sectors.model';
import { ExperienceLevelsService } from '../../../../admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from '../../../../admin/dropdown-values/functional-area/functional-areas.service';
import { FunctionalArea } from '@shared/models/functional-areas.model';
import { ExperienceLevel } from '@shared/models/experience-levels.model';

@Component({
	selector: 'hyr-professional-experience-form',
	templateUrl: './professional-experience-form.component.html',
	styleUrls: ['./professional-experience-form.component.scss'],
})
export class ProfessionalExperienceFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	fieldsList = [];
	priorExperience: InputBase<string | boolean> = new Radio({
		key: 'priorExperience',
		value: 'yes',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
		},
	});
	sector: InputBase<string> = new Dropdown({
		key: 'sector',
		value: '',
		label: 'job_seeker.sector_experience',
		placeholder: 'job_seeker.select',
		options: [],
	});
	functionalArea: InputBase<string> = new Dropdown({
		key: 'functionalArea',
		value: '',
		label: 'job_seeker.functional_area',
		placeholder: 'job_seeker.select',
		options: [],
	});
	experienceLevel: InputBase<string> = new Dropdown({
		key: 'experienceLevel',
		value: '',
		label: 'job_seeker.experience_level',
		placeholder: 'job_seeker.select',
		options: [],
	});
	jobByTitle: InputBase<string> = new TextBox({
		key: 'jobByTitle',
		value: '',
		label: 'job_seeker.job_by_title',
		placeholder: 'job_seeker.enter_job_title',
	});
	yearOfExperience: InputBase<string> = new TextBox({
		key: 'yearOfExperience',
		value: '',
		label: 'job_seeker.year_of_experience',
		placeholder: 'job_seeker.please_enter_your_total_years_of_experience',
	});
	lastMonthSalary: InputBase<string> = new TextBox({
		key: 'lastMonthSalary',
		value: '',
		label: 'job_seeker.last_month_salary',
		placeholder: 'job_seeker.last_month_salary',
	});
	expectedMonthlySalary: InputBase<string> = new TextBox({
		key: 'expectedMonthlySalary',
		value: '',
		label: 'job_seeker.expected_monthly_salary',
		placeholder: 'job_seeker.expected_monthly_salary',
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private sectorsService: SectorsService,
		private experienceLevelsService: ExperienceLevelsService,
		private functionalAreasService: FunctionalAreasService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getSectorsList();
		this.getExperienceLevelsList();
		this.getFunctionalAreasList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		console.log(changes.fields.currentValue);
		// fill fields from the api
		if (changes.fields.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professionalExperiencesForms') as FormGroup;
	}

	get priorExperienceControl(): FormGroup {
		return this.professionalExperiencesForms.get('priorExperience') as FormGroup;
	}

	getSectorsList(): void {
		this.sectorsService.getSectorsList().subscribe((data: any) => {
			this.fillSectorsList(data.docs);
		});
	}

	getExperienceLevelsList(): void {
		this.experienceLevelsService.getExperienceLevelsList().subscribe((data: any) => {
			this.fillExperienceLevelsList(data.docs);
		});
	}

	getFunctionalAreasList(): void {
		this.functionalAreasService.getFunctionalAreasList().subscribe((data: any) => {
			this.fillFunctionalAreasList(data.docs);
		});
	}

	fillSectorsList(sectorsList: Sector[]): void {
		this.sector.options = sectorsList.map((sector, index) => {
			return {
				id: index,
				key: sector._id,
				value: sector.name,
			};
		});
	}

	fillExperienceLevelsList(experienceLevelList: ExperienceLevel[]): void {
		this.experienceLevel.options = experienceLevelList.map((experienceLevel, index) => {
			return {
				id: index,
				key: experienceLevel._id,
				value: experienceLevel.name,
			};
		});
	}

	fillFunctionalAreasList(functionalAreaList: FunctionalArea[]): void {
		this.functionalArea.options = functionalAreaList.map((functionalArea, index) => {
			return {
				id: index,
				key: functionalArea._id,
				value: functionalArea.name,
			};
		});
	}

	updatePriorExperience($event: any): void {
		this.priorExperienceControl.patchValue($event.value);
		this.priorExperience.value = $event.value;
	}

	initializeForm(): void {
		this.formGroup.addControl(
			'professionalExperiencesForms',
			this.fb.group({
				priorExperience: this.inputsGenerator.generateFormControl(this.priorExperience),
				jobByTitle: this.inputsGenerator.generateFormControl(this.jobByTitle),
				sector: this.inputsGenerator.generateFormControl(this.sector),
				functionalArea: this.inputsGenerator.generateFormControl(this.functionalArea),
				experienceLevel: this.inputsGenerator.generateFormControl(this.experienceLevel),
				yearOfExperience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				lastMonthSalary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				expectedMonthlySalary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
			}),
		);
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
