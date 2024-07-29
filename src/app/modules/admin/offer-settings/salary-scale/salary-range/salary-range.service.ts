import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { SalaryScaleLevel, SalaryRangePayLoad } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { SalaryScaleUnit } from '@shared/models/salary-scale-units.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class SalaryRangeService {
	constructor(
		private httpClient: HttpClient,
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private currentUserService: CurrentUserService,
	) {}

	getLevelFormInput(level: SalaryScaleLevel): FormControl {
		const schema = new Dropdown({
			key: this.getLevelControlName(level),
			label: level.name,
			config: {
				classes: 'w-100',
			},
		});

		return this.inputsGenerator.generateFormControl(schema);
	}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	createNew(salaryRang: SalaryRangePayLoad): Observable<any> {
		return this.httpClient.post(`${apiPaths.admin.offerSettings.createSalaryRange}`, salaryRang);
	}

	update(salaryRang: SalaryRangePayLoad): Observable<any> {
		return this.httpClient.put(
			`${apiPaths.admin.offerSettings.updateSalaryRange.replace('{salary_range_id}', salaryRang._id || '')}`,
			salaryRang,
		);
	}

	delete(id?: string): Observable<any> {
		return this.httpClient.delete(
			`${apiPaths.admin.offerSettings.deleteSalaryRange.replace('{salary_range_id}', id || '')}`,
		);
	}

	getSalaryRanges(options: any): Observable<any> {
		return this.httpClient.get(`${apiPaths.admin.offerSettings.getSalaryRange}`, { params: options as any }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	generateLevelUnitInputOptions({
		units,
		selectedParentLevelUnitId,
		currentUserLanguage,
	}: {
		units: SalaryScaleUnit[];
		selectedParentLevelUnitId: string | undefined;
		currentUserLanguage: string;
	}): Option[] {
		const filteredUnits = units.filter(
			({ parent }) => (selectedParentLevelUnitId && parent === selectedParentLevelUnitId) || !parent,
		);

		return filteredUnits.map(({ _id, translations, name }) => ({
			_id,
			option: translations?.[currentUserLanguage]?.name || name || '',
			translations,
		}));
	}

	generateLevelInputSchema({
		level: { name, units },
		selectedParentLevelUnitId,
		currentUserLanguage,
		canShowCurrentLevelOptions,
		currentLevelValue,
		exists,
		editableMode,
		levelKey,
	}: {
		level: SalaryScaleLevel;
		selectedParentLevelUnitId: string | undefined;
		currentUserLanguage: string;
		canShowCurrentLevelOptions: boolean;
		currentLevelValue: string | undefined;
		exists: boolean;
		editableMode: boolean;
		levelKey: string;
	}): DynamicInput {
		return {
			key: levelKey,
			label: name,
			searchable: true,
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: canShowCurrentLevelOptions
				? this.generateLevelUnitInputOptions({
						units,
						selectedParentLevelUnitId,
						currentUserLanguage,
				  })
				: [],
			answer: canShowCurrentLevelOptions && currentLevelValue ? [currentLevelValue] : [],
			config: {
				isReadOnly: !editableMode || !canShowCurrentLevelOptions,
			},
			validations: {
				exists,
			},
		};
	}

	generateSalaryScaleLevels({
		salaryScaleLevels,
		selectedUnits,
		formGroup,
		controlName,
		editableMode = true,
		isFirstLevelRequired = false,
	}: {
		salaryScaleLevels: SalaryScaleLevel[];
		selectedUnits: SalaryScaleUnit[] | undefined;
		formGroup: FormGroup | null;
		controlName: string;
		editableMode?: boolean;
		isFirstLevelRequired?: boolean;
	}): DynamicInput[] {
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const levelInputs: DynamicInput[] = [];
		let isParentLevelHasValue = false;
		const formGroupControls = {};
		if (formGroup?.controls?.[controlName]) {
			formGroup.removeControl(controlName);
		}

		salaryScaleLevels.forEach((level, index) => {
			const levelKey = this.getLevelControlName(level);
			const currentLevelValue = selectedUnits?.find(unit => unit?.level?._id === level._id)?._id;
			const canShowCurrentLevelOptions = index === 0 || isParentLevelHasValue;
			const selectedParentLevelUnitId = levelInputs?.[index - 1]?.answer?.[0];
			isParentLevelHasValue = canShowCurrentLevelOptions && !!currentLevelValue;
			levelInputs.push(
				this.generateLevelInputSchema({
					level,
					selectedParentLevelUnitId,
					currentUserLanguage,
					canShowCurrentLevelOptions,
					currentLevelValue,
					exists: isFirstLevelRequired && !index,
					editableMode,
					levelKey,
				}),
			);
			formGroupControls[levelKey] = [''];
		});

		formGroup?.addControl(controlName, this.fb.group(formGroupControls));
		return levelInputs;
	}

	onLevelChanged({
		event,
		targetIndex,
		salaryScaleLevelsSchemas,
		salaryScaleLevels,
	}: {
		event: { event: { id: string } };
		targetIndex: number;
		salaryScaleLevelsSchemas: DynamicInput[];
		salaryScaleLevels: SalaryScaleLevel[];
	}): void {
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const selectedParentLevelUnitId = event?.event?.id;
		const level = salaryScaleLevels?.[targetIndex + 1];
		if (selectedParentLevelUnitId) {
			salaryScaleLevelsSchemas[targetIndex + 1] = {
				...salaryScaleLevelsSchemas[targetIndex + 1],
				config: {
					isReadOnly: false,
				},
				options: this.generateLevelUnitInputOptions({
					units: level.units,
					selectedParentLevelUnitId,
					currentUserLanguage,
				}),
				answer: [],
			};
		}

		for (
			let index = selectedParentLevelUnitId ? targetIndex + 2 : targetIndex + 1;
			index < salaryScaleLevelsSchemas.length;
			index++
		) {
			salaryScaleLevelsSchemas[index] = {
				...salaryScaleLevelsSchemas[index],
				config: {
					isReadOnly: true,
				},
				answer: [],
			};
		}
	}

	getSelectedUnitsFromFormValue({
		salaryScaleLevels,
		salaryScaleUnitsformGroupValue,
	}: {
		salaryScaleLevels: SalaryScaleLevel[];
		salaryScaleUnitsformGroupValue: { [key in string]: string };
	}): string[] {
		return salaryScaleLevels
			?.map(level => {
				return salaryScaleUnitsformGroupValue[this.getLevelControlName(level)];
			})
			.filter((unit: string) => unit);
	}
}
