import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { HiringProgramService } from '../../services/hiring-program.service';
import { MatchingFormula } from '@shared/models/hiring-programs.model';

@Component({
	selector: 'hyr-candidate-formula-hiring-program',
	templateUrl: './hiring-program-formula-form.component.html',
	styleUrls: ['./hiring-program-formula-form.component.scss'],
})
export class HiringProgramFormulaFormComponent implements OnInit {
	@Input() hiringProgramFormGroup = new FormGroup({});
	@Input() jobseekerFieldsList: DynamicInput[] = [];
	@Input() matchingFormula: MatchingFormula | undefined;
	@Output() removedHiringProgramFormula = new EventEmitter();
	selectedMatchingFormula: DynamicInput | undefined;
	selectedJobseekerFieldInput: DynamicInput | undefined;
	isSelectedMatchingFormulaComposite = false;
	isRelativeInputShown = false;
	jobseekerInputFieldsDropdown!: DynamicInput;
	jobseekerInputSubFields!: DynamicInput;
	relationDropdown?: DynamicInput;
	comparisonValues: DynamicInput = {
		key: 'value',
		label: 'settings.hiring_program.data',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: { exists: true },
	};
	isRelativeInput: DynamicInput = {
		key: 'is_relative',
		label: 'settings.hiring_program.is_relative',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true, removeControllerOnDestroy: true },
	};
	isInternalDataHubCheckbox: DynamicInput = {
		key: 'is_internal_data_hub',
		label: 'settings.hiring_program.is_internal_data_hub',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true },
	};

	constructor(private hiringProgramService: HiringProgramService) {}

	ngOnInit(): void {
		this.initializeInputs();
	}

	initializeInputs(): void {
		const { field, sub_field } = this.matchingFormula || {};
		this.jobseekerInputFieldsDropdown = this.hiringProgramService.initializeJobseekerFieldDropdown({
			jobseekerFieldsList: this.jobseekerFieldsList,
			answer: field,
		});
		this.relationDropdown = this.hiringProgramService.initializeRelationDropdown();
		this.handleChangeOnHiringProgramFormulaMainField({ selectedFieldId: field || '' });
		if (sub_field && this.selectedMatchingFormula) {
			this.jobseekerInputSubFields = this.hiringProgramService.initializeJobseekerSubFieldDropdown({
				selectedMatchingFormula: this.selectedMatchingFormula,
				answer: sub_field,
			});
			this.getSelectedJobseekerFieldInputFromComposite({ value: sub_field });
		}
		this.changeInputsDependingOnMatchingFormula({ matchingFormula: this.matchingFormula });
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
			this.hiringProgramFormGroup.patchValue({
				...(!fromSubField && { sub_field: undefined }),
				relation: undefined,
				value: undefined,
			});
		}
		this.changeInputsDependingOnMatchingFormula({});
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
			this.isRelativeInputShown = this.selectedJobseekerFieldInput.type === INPUT_BUILDER_TYPES.DATE;
			this.comparisonValues = comparisonValues;
			this.relationDropdown = relationDropdown;
		}
	}

	getSelectedJobseekerFieldInputFromComposite({ value }: { value: string }): void {
		this.selectedJobseekerFieldInput = this.selectedMatchingFormula?.children?.find(({ key }) => key === value);
	}

	handleChangeOnHiringProgramFormulaMainField({ selectedFieldId }: { selectedFieldId: string }): void {
		this.selectedMatchingFormula = this.jobseekerFieldsList.find(({ _id }) => _id === selectedFieldId);
		this.isSelectedMatchingFormulaComposite = this.selectedMatchingFormula?.type === COMPOSITE;
		if (this.isSelectedMatchingFormulaComposite && this.selectedMatchingFormula) {
			this.jobseekerInputSubFields = this.hiringProgramService.initializeJobseekerSubFieldDropdown({
				selectedMatchingFormula: this.selectedMatchingFormula,
			});
			this.selectedJobseekerFieldInput = undefined;
		} else {
			this.selectedJobseekerFieldInput = this.selectedMatchingFormula;
		}
	}

	removeHiringProgramCandidateFormula(): void {
		this.removedHiringProgramFormula.emit();
	}
}
