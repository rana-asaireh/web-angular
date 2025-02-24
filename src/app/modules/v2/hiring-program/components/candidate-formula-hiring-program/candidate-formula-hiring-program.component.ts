import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { COMPOSITE } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { HiringProgramService } from '../../services/hiring-program.service';
import { MatchingFormula } from '@shared/models/hiring-programs.model';

@Component({
	selector: 'hyr-candidate-formula-hiring-program',
	templateUrl: './candidate-formula-hiring-program.component.html',
	styleUrls: ['./candidate-formula-hiring-program.component.scss'],
})
export class CandidateFormulaHiringProgramComponent implements OnInit, OnChanges {
	@Input() formGroup: any = new FormGroup({});
	@Input() jobseekerFieldsList: DynamicInput[] = [];
	@Input() matchingFormula: MatchingFormula | undefined;
	@Output() removedCandidateFormula = new EventEmitter();
	selectedMatchingFormula: DynamicInput | undefined;
	selectedInput: DynamicInput | undefined;
	isSelectedMatchingFormulaComposite = false;
	isRelativeInputShown = false;
	candidateMatchingFormula: DynamicInput = {
		key: 'field',
		label: 'settings.hiring_program.candidate_matching_formula',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: { exists: true },
		keyReference: 0,
	};
	subField: DynamicInput = {
		key: 'sub_field',
		label: 'settings.hiring_program.sub_field',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: { exists: true },
		config: { removeControllerOnDestroy: true },
	};
	relationInput: DynamicInput = {
		key: 'relation',
		label: 'settings.hiring_program.relation',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: { exists: true },
	};
	candidateFormulaValues: DynamicInput = {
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
	isInternalInput: DynamicInput = {
		key: 'is_internal',
		label: 'settings.hiring_program.is_internal',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true },
	};

	constructor(private translateService: TranslateService, private hiringProgramService: HiringProgramService) {}
	ngOnInit(): void {
		if (this.matchingFormula) {
			this.patchFormulaValues();
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.jobseekerFieldsList) {
			this.initializeInputs();
		}
	}

	initializeInputs(): void {
		this.candidateMatchingFormula.options = this.jobseekerFieldsList.map(({ _id = '', label }) => {
			return { _id, option: this.translateService.instant(label) };
		});
		this.candidateMatchingFormula.keyReference = Math.random();
	}

	patchFormulaValues(): void {
		const { field, sub_field } = this.matchingFormula || {};
		if (sub_field) {
			this.candidateFormulaChanged({ value: field || '', isReset: false });
			this.candidateFormulaChanged({ value: sub_field, fromSubField: true, isReset: false });
		} else {
			this.candidateFormulaChanged({ value: field || '', isReset: false });
		}
		setTimeout(() => {
			this.formGroup.patchValue(this.matchingFormula);
		});
	}

	candidateFormulaChanged({
		value,
		fromSubField = false,
		isReset = true,
	}: {
		value: string;
		fromSubField?: boolean;
		isReset?: boolean;
	}): void {
		if (fromSubField && this.selectedMatchingFormula) {
			this.selectedInput = this.selectedMatchingFormula.children?.find(({ key }) => key === value);
		} else {
			this.selectedMatchingFormula = this.jobseekerFieldsList.find(({ _id }) => _id === value);
			this.isSelectedMatchingFormulaComposite = this.selectedMatchingFormula?.type === COMPOSITE;
			if (this.isSelectedMatchingFormulaComposite && this.selectedMatchingFormula) {
				this.fillSubfieldOptions({ selectedMatchingFormula: this.selectedMatchingFormula });
				this.selectedInput = undefined;
			} else {
				this.selectedInput = this.selectedMatchingFormula;
			}
		}
		if (isReset) {
			this.formGroup.patchValue({
				...(!fromSubField && { sub_field: undefined }),
				relation: undefined,
				value: undefined,
			});
		}

		if (this.selectedInput) {
			const {
				relationInput,
				candidateFormulaValues,
			} = this.hiringProgramService.changeInputsDependingOnMatchingFormula({
				selectedMatchingFormula: this.selectedInput,
			});
			this.isRelativeInputShown = this.selectedInput.type === INPUT_BUILDER_TYPES.DATE;
			this.candidateFormulaValues = candidateFormulaValues;
			this.relationInput = relationInput;
		}
	}

	fillSubfieldOptions({ selectedMatchingFormula }: { selectedMatchingFormula: DynamicInput }): void {
		this.subField.options = selectedMatchingFormula.children
			?.filter(child => child.type !== INPUT_BUILDER_TYPES.UPLOAD)
			.map(({ key, label }) => {
				return { _id: key, option: this.translateService.instant(label) };
			});
		this.subField.keyReference = Math.random();
	}

	removeCandidateFormula(): void {
		this.removedCandidateFormula.emit();
	}
}
