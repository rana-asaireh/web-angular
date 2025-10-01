import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { HiringProgramService } from '../../services/hiring-program.service';
import { MatchingFormula } from '@shared/models/hiring-programs.model';
import { HAS_VALUE_KEY, HAS_VALUE_OPTION, SALARY_SCALE_UNITS_KEY } from '@shared/constants/hiring-program';

@Component({
	selector: 'hyr-candidate-formula-hiring-program',
	templateUrl: './hiring-program-formula-form.component.html',
	styleUrls: ['./hiring-program-formula-form.component.scss'],
})
export class HiringProgramFormulaFormComponent implements OnInit {
	@Input() hiringProgramFormGroup = new FormGroup({});
	@Input() jobseekerFieldsList: DynamicInput[] = [];
	@Input() matchingFormula?: MatchingFormula;
	@Output() removedHiringProgramFormula = new EventEmitter();
	SALARY_SCALE_UNITS_KEY = SALARY_SCALE_UNITS_KEY;
	HAS_VALUE_KEY = HAS_VALUE_KEY;
	selectedMatchingFormula?: DynamicInput;
	selectedJobseekerFieldInput?: DynamicInput;
	isSelectedMatchingFormulaComposite = false;
	showComparisonValuesInput = true;
	isRelativeCheckboxShown = false;
	compareWithJobPostCheckbox?: DynamicInput;
	jobseekerInputFieldsDropdown!: DynamicInput;
	jobseekerInputSubFields!: DynamicInput;
	relationDropdown?: DynamicInput;
	comparisonValues?: DynamicInput;
	isJobLevelRelated?: DynamicInput;

	isRelativeCheckbox?: DynamicInput;
	isInternalDataHubCheckbox?: DynamicInput;
	constructor(private hiringProgramService: HiringProgramService) {}

	ngOnInit(): void {
		this.initializeInputs();
	}

	initializeInputs(): void {
		const {
			field,
			sub_field,
			is_internal_data_hub,
			compare_from_job_post,
			relation,
			is_relative,
			is_job_level_related,
		} = this.matchingFormula || {};
		this.initializeJobseekerFieldDropdown({ field });
		this.initializeIsInternalDataHubCheckbox({ is_internal_data_hub });
		this.initializeIsRelativeCheckbox({ is_relative });
		this.initializeRelationDropdown({ relation });
		this.handleChangeOnHiringProgramFormulaMainField({ selectedFieldId: field || '' });
		this.initializeJobseekerSubFieldDropdown({ sub_field });
		this.initializeCompareWithJobPostCheckbox({ compare_from_job_post });
		this.initializeIsJobLevelRelatedCheckbox({ is_job_level_related });
		this.changeInputsDependingOnMatchingFormula({ matchingFormula: this.matchingFormula });
	}

	initializeJobseekerSubFieldDropdown({ sub_field }: { sub_field?: string }) {
		if (sub_field && this.selectedMatchingFormula) {
			this.jobseekerInputSubFields = this.hiringProgramService.initializeJobseekerSubFieldDropdown({
				selectedMatchingFormula: this.selectedMatchingFormula,
				answer: sub_field,
				isHasValueRelationSelected: this.hiringProgramService.checkIfHasValueRelationSelected({
					formGroup: this.hiringProgramFormGroup,
					matchingFormula: this.matchingFormula,
				}),
			});
			this.getSelectedJobseekerFieldInputFromComposite({ value: sub_field });
		}
	}

	initializeRelationDropdown({ relation }: { relation?: string }): void {
		this.relationDropdown = this.hiringProgramService.initializeRelationDropdown({ relation });
	}

	initializeIsRelativeCheckbox({ is_relative = false }: { is_relative?: boolean }): void {
		this.isRelativeCheckbox = this.hiringProgramService.initializeIsRelativeCheckbox({
			value: is_relative,
		});
	}

	initializeIsInternalDataHubCheckbox({ is_internal_data_hub = false }: { is_internal_data_hub?: boolean }): void {
		this.isInternalDataHubCheckbox = this.hiringProgramService.initializeIsInternalDataHubCheckbox({
			value: is_internal_data_hub,
		});
	}

	initializeJobseekerFieldDropdown({ field }: { field?: string }): void {
		this.jobseekerInputFieldsDropdown = this.hiringProgramService.initializeJobseekerFieldDropdown({
			jobseekerFieldsList: this.jobseekerFieldsList,
			answer: field,
		});
	}

	initializeCompareWithJobPostCheckbox({ compare_from_job_post = false }: { compare_from_job_post?: boolean }): void {
		this.compareWithJobPostCheckbox = this.hiringProgramService.initializeCompareWithJobPostCheckbox({
			value: compare_from_job_post,
		});
	}

	initializeIsJobLevelRelatedCheckbox({ is_job_level_related }: { is_job_level_related?: boolean }): void {
		this.isJobLevelRelated = {
			key: 'is_job_level_related',
			label: 'settings.hiring_program.is_job_level_related',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: { hideTopLabel: true, removeControllerOnDestroy: true },
			value: !!is_job_level_related,
		};
	}

	hiringProgramFormulaChanged({
		value,
		fromSubField = false,
		isReset = true,
	}: {
		value: string;
		fromSubField?: boolean;
		isReset?: boolean;
	}): void {
		fromSubField && this.selectedMatchingFormula
			? this.getSelectedJobseekerFieldInputFromComposite({ value })
			: this.handleChangeOnHiringProgramFormulaMainField({ selectedFieldId: value });
		if (isReset) {
			this.resetFormulaDependentFields({ fromSubField });
		}
		this.changeInputsDependingOnMatchingFormula({});
	}

	resetFormulaDependentFields({ fromSubField }: { fromSubField: boolean }) {
		const canClearRelationValue = this.hiringProgramFormGroup.value.relation !== HAS_VALUE_KEY;
		this.hiringProgramFormGroup.patchValue({
			...(!fromSubField && { sub_field: undefined }),
			...(canClearRelationValue && { relation: undefined }),
			value: undefined,
		});
	}

	changeInputsDependingOnMatchingFormula({ matchingFormula }: { matchingFormula?: MatchingFormula }): void {
		if (this.selectedJobseekerFieldInput) {
			const {
				relationDropdown,
				comparisonValues,
			} = this.hiringProgramService.changeInputsDependingOnMatchingFormula({
				selectedMatchingFormula: this.selectedJobseekerFieldInput,
				matchingFormula,
			});
			this.isRelativeCheckboxShown = this.selectedJobseekerFieldInput.type === INPUT_BUILDER_TYPES.DATE;
			if (this.comparisonValues && comparisonValues) {
				comparisonValues.keyReference = Math.random();
			}
			this.comparisonValues = comparisonValues;
			this.relationDropdown = relationDropdown;
		} else {
			this.resetRelationDropdownOptions();
		}
	}

	resetRelationDropdownOptions(): void {
		if (this.relationDropdown) {
			this.relationDropdown = { ...this.relationDropdown, options: [HAS_VALUE_OPTION] };
		}
	}

	relationDropdownChanged({ value }: { value: string }): void {
		const isHasValueRelation = value === HAS_VALUE_KEY;
		this.showComparisonValuesInput = !isHasValueRelation;
		this.hiringProgramService.changeSubfieldValidation({
			formGroup: this.hiringProgramFormGroup,
			hasValueRelation: isHasValueRelation,
			jobseekerInputSubFields: this.jobseekerInputSubFields,
		});
	}

	getSelectedJobseekerFieldInputFromComposite({ value }: { value: string }): void {
		this.selectedJobseekerFieldInput = this.selectedMatchingFormula?.children?.find(({ key }) => key === value);
	}

	handleChangeOnHiringProgramFormulaMainField({ selectedFieldId }: { selectedFieldId: string }): void {
		this.selectedMatchingFormula = this.jobseekerFieldsList.find(({ _id }) => _id === selectedFieldId);
		this.isSelectedMatchingFormulaComposite = this.selectedMatchingFormula?.type === COMPOSITE;
		if (this.isSelectedMatchingFormulaComposite && this.selectedMatchingFormula) {
			const hasValueRelation = this.hiringProgramService.checkIfHasValueRelationSelected({
				formGroup: this.hiringProgramFormGroup,
				matchingFormula: this.matchingFormula,
			});
			this.jobseekerInputSubFields = this.hiringProgramService.initializeJobseekerSubFieldDropdown({
				selectedMatchingFormula: this.selectedMatchingFormula,
				isHasValueRelationSelected: hasValueRelation,
			});
			this.selectedJobseekerFieldInput = undefined;
			this.relationDropdown = this.hiringProgramService.initializeRelationDropdown({});
		} else {
			this.selectedJobseekerFieldInput = this.selectedMatchingFormula;
		}
	}

	removeHiringProgramCandidateFormula(): void {
		this.removedHiringProgramFormula.emit();
	}
}
