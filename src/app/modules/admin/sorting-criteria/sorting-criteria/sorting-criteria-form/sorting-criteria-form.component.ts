import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { TranslateService } from '@ngx-translate/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { SortingCriteriaService } from '../../sorting-criteria.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { SortingCriteriaModel } from '@shared/models/sorting-criteria.model';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-sorting-criteria-form',
	templateUrl: './sorting-criteria-form.component.html',
	styleUrls: ['./sorting-criteria-form.component.scss'],
})
export class SortingCriteriaFormComponent implements OnChanges {
	@Input() formGroup = new FormGroup({});
	@Input() selectedCriteriasList: SortingCriteriaModel[] = [];
	@Input() allCriteriasList!: SortingCriteriaModel[];
	@Input() isSubmitDisabled = false;
	@Input() isModal = false;
	@Output() submitClicked = new EventEmitter();
	selectedCriteriasListOptions!: SortingCriteriaModel[];
	subPercentagesSum = 0;
	selectCriteria: DynamicInput = {
		key: 'select_criteria',
		label: 'settings.sorting_criteria.select_criteria',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		options: [],
	};
	keyReference = 0;
	mainPercent: DynamicInput = {
		key: 'main_percent',
		label: 'settings.sorting_criteria.percent_v1',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			exists: true,
			max: 100,
			min: 1,
		},
	};
	subPercent: InputBase<string> = new TextBox({
		key: 'percent',
		label: '',
		value: '',
		type: 'number',
		validation: {
			required: true,
			max: 100,
			min: 1,
		},
		config: {
			hideTopLabel: true,
		},
	});
	subPercentChanged: Subject<string> = new Subject<string>();

	constructor(private translate: TranslateService, private sortingCriteriaService: SortingCriteriaService) {}

	ngOnChanges(): void {
		this.formGroup.addControl('selected_criterias', new FormArray([]));
		this.getAllSortingCriterias();
	}

	get selectedCriterias(): FormArray {
		return this.formGroup.get('selected_criterias') as FormArray;
	}

	getAllSortingCriterias(): void {
		this.sortingCriteriaService.getAllScoringCriterias().subscribe((data: SortingCriteriaModel[]) => {
			this.selectCriteria.options = data.map((criteria: SortingCriteriaModel) => {
				return {
					_id: criteria.name,
					label: criteria.name,
					option: this.translate.instant(`settings.sorting_criteria.${criteria.name}`),
				};
			});
			this.filterDropdownOptions();
			if (!this.selectedCriterias.length) {
				this.initForm();
			}
		});
	}

	filterDropdownOptions(): void {
		const currentSelectedNames = this.selectedCriterias.value.map(
			(selected: SortingCriteriaModel) => selected.name,
		);
		const options = this.selectCriteria.options ?? [];
		this.selectCriteria.options = options.map(option => {
			const isDisabled = currentSelectedNames.includes(option.label);
			return { ...option, disabled: isDisabled };
		});
	}

	initForm(): void {
		this.selectedCriteriasListOptions = this.selectedCriteriasList
			? this.selectedCriteriasList.map((criteria: SortingCriteriaModel) => {
					return {
						name: criteria.name,
						percent: criteria.percent,
					};
			  })
			: [];

		this.selectedCriteriasListOptions.map((selectedCriteria: any) => {
			const criteriaOption = this.getOption(selectedCriteria.name);

			if (this.selectCriteria.options && typeof criteriaOption !== 'undefined') {
				criteriaOption.disabled = true;
				this.keyReference = Math.random();
			}
			this.selectedCriterias.push(
				new FormGroup({
					name: new FormControl(selectedCriteria.name),
					label: new FormControl(
						this.translate.instant(`settings.sorting_criteria.${selectedCriteria.name}`),
					),
					percent: new FormControl(selectedCriteria.percent ? String(selectedCriteria.percent) : ''),
				}),
			);
		});

		this.subPercentagesSum = this.sortingCriteriaService.getTotalPercentage(
			this.formGroup.value.selected_criterias,
		);
	}

	selectedCriteriaGroup(index: number): FormGroup {
		return this.selectedCriterias.controls[index] as FormGroup;
	}

	subPercentUpdated($event: any): void {
		if (!this.subPercentChanged.observers.length) {
			this.subPercentChanged.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(_ => {
				this.subPercentagesSum = this.sortingCriteriaService.getTotalPercentage(
					this.formGroup.value.selected_criterias,
				);
			});
		}
		this.subPercentChanged.next($event);
	}

	getOption(criteriaName: string): Option | undefined {
		return this.selectCriteria.options?.find((option: Option) => {
			return option.label === criteriaName;
		});
	}

	addNewSortCriteria(): void {
		const mainPercentControl = this.formGroup.get('main_percent')?.value;
		if (mainPercentControl && mainPercentControl < 1) {
			return;
		}

		const criteriaName = this.formGroup.get('select_criteria')?.value;
		const criteriaOption = this.getOption(criteriaName);

		if (this.selectCriteria.options && typeof criteriaOption !== 'undefined') {
			criteriaOption.disabled = true;
			this.keyReference = Math.random();
		}

		this.selectedCriterias.push(
			new FormGroup({
				name: new FormControl(criteriaOption?.label ? criteriaOption.label : ''),
				label: new FormControl(this.translate.instant(`settings.sorting_criteria.${criteriaName}`)),
				percent: new FormControl(mainPercentControl),
			}),
		);

		this.subPercentagesSum = this.sortingCriteriaService.getTotalPercentage(
			this.formGroup.value.selected_criterias,
		);
		this.formGroup.get('select_criteria')?.reset();
		this.formGroup.get('main_percent')?.reset();
	}

	removeCriteria(index: number): void {
		const criteriaName = this.selectedCriterias.at(index).get('name')?.value;
		const criteriaOption = this.getOption(criteriaName);
		if (this.selectCriteria.options && criteriaOption) {
			criteriaOption.disabled = false;
			this.keyReference = Math.random();
		}

		this.selectedCriterias.removeAt(index);
		this.subPercentagesSum = this.sortingCriteriaService.getTotalPercentage(
			this.formGroup.value.selected_criterias,
		);
	}
}
