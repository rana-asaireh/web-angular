import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators, ValidatorFn } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobSeekerSkill, Skill } from '@shared/models/skills.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-skills-form',
	templateUrl: './skills-form.component.html',
	styleUrls: ['./skills-form.component.scss'],
})
export class SkillsFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	@Input() fields: any;
	skillsList: any = [];
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() JobSeekerSkills: JobSeekerSkill[] = [
		{
			name: '',
			level: 'beginner',
		},
	];
	skill: InputBase<string> = new Dropdown({
		key: 'skill',
		label: '',
		value: '',
		placeholder: 'job_seeker.skill_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			isSearchable: true,
			addTag: true,
			customTagHint: 'others.press_enter_to_add',
			isFlat: true,
			dropdownTextTurncate: true,
			withDeleted: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
	});

	levels: DynamicInput = {
		key: 'level',
		label: 'job_seeker.experience_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			hideTopLabel: true,
			isFlat: true,
			dropdownTextTurncate: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		validations: {
			exists: true,
		},
		options: [
			{ _id: 'beginner', option: 'fields_list.beginner' },
			{ _id: 'intermediate', option: 'fields_list.intermediate' },
			{ _id: 'expert', option: 'fields_list.expert' },
		],
	};
	@Input() isSkillsValidationDisabled = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
		private listService: ListService,
	) {}

	ngOnInit(): void {
		if (this.skill.validation && this.fields?.length) {
			this.skill.validation.isRequired = this.fields[0].validations?.exists;
		}
		this.getSkillsList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		const skillsValidators = this.getSkillsValidators();
		// If no already saved skills
		if (!changes?.sectionFormData?.currentValue) {
			this.formGroup.addControl(
				'skills',
				this.fb.array(
					this.JobSeekerSkills.map(() => {
						return new FormGroup({
							skill: this.inputsGenerator.generateFormControl(this.skill),
						});
					}),
					skillsValidators,
				),
			);
		} else {
			this.formGroup.addControl(
				'skills',
				this.fb.array(
					changes?.sectionFormData?.currentValue.value
						.filter((item: any) => {
							return item.skill;
						})
						?.map((item: any) => {
							this.skill?.options?.push({
								id: this.skill?.options.length,
								key: item.skill?._id,
								value: item.skill?.job_seeker,
							});

							this.skillsList.push({ skill: item.skill._id, level: item.level });
							return new FormGroup({
								skill: this.inputsGenerator.generateFormControl(this.skill),
							});
						}),
					skillsValidators,
				),
			);

			this.ref.detectChanges();
			this.skills.patchValue(this.skillsList);
		}
	}

	get skills(): FormArray {
		return this.formGroup.get('skills') as FormArray;
	}

	skillGroup(index: number): FormGroup {
		return this.skills.controls[index] as FormGroup;
	}

	resetSkillsList(): void {
		this.skillsList = [];
		this.skills.value.forEach((item: any) => {
			if (item.skill) {
				this.skillsList.push(item);
			}
		});

		this.getSkillsList();
	}

	getSkillsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.skills,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.skillsList.forEach((selectedSkill: any) => {
					data.docs.forEach((item: any, index: number) => {
						if (selectedSkill.skill === item._id) {
							data.docs.splice(index, 1);
							return;
						}
					});
				});
				this.fillSkillsList(data.docs);
			});
	}

	fillSkillsList(skillsList: Skill[]): void {
		this.skill.options = skillsList.map((skill, index) => {
			return {
				id: index,
				key: skill._id || '',
				value: skill.job_seeker || '',
			};
		});
	}

	addNewSkill(): void {
		if (this.skills.length < 5) {
			this.skills.push(
				new FormGroup({
					skill: this.inputsGenerator.generateFormControl(this.skill),
				}),
			);
		}
	}

	removeSkill(index: number): void {
		if (this.skills.length >= 1) {
			this.skills.removeAt(index);
			this.resetSkillsList();
		}
	}
	getSkillsValidators(): ValidatorFn[] {
		return this.isSkillsValidationDisabled
			? [Validators.maxLength(5)]
			: [Validators.minLength(3), Validators.maxLength(5)];
	}
}
