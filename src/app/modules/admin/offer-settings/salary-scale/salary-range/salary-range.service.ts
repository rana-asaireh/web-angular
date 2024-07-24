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

	buildForm({
		levels,
		formGroup,
		isDependent = false,
	}: {
		levels: SalaryScaleLevel[];
		formGroup: FormGroup;
		isDependent?: boolean;
	}): Dropdown<{}>[] {
		levels.forEach(level => {
			formGroup.addControl(this.getLevelControlName(level), this.getLevelFormInput(level));
		});
		return levels.map((level, index) => {
			return new Dropdown({
				key: this.getLevelControlName(level),
				label: level.name,
				config: {
					classes: 'w-100',
					isReadOnly: isDependent ? !!index : false,
					isSearchable: true,
				},
				options: level.units.map((unit, unitIndex) => {
					return {
						id: unitIndex,
						key: unit._id,
						value: unit.name,
					};
				}),
			});
		});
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
		return units
			.filter(({ parent }) => (selectedParentLevelUnitId && parent === selectedParentLevelUnitId) || !parent)
			.map(({ _id, translations, name }) => ({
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
			options:
				canShowCurrentLevelOptions && editableMode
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
		levels,
		selectedUnits,
		formGroup,
		controlName,
		editableMode = true,
	}: {
		levels: SalaryScaleLevel[];
		selectedUnits: SalaryScaleUnit[] | undefined;
		formGroup: FormGroup | null;
		controlName: string;
		editableMode?: boolean;
	}): DynamicInput[] {
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const levelInputs: DynamicInput[] = [];
		let isParentLevelHasValue = false;
		const formGroupControls = {};
		formGroup?.removeControl(controlName);

		levels.forEach((level, index) => {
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
					exists: !index,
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
		SalaryScalelevelsSchemas,
		SalaryScaleLevelsListData,
	}: {
		event: { event: { id: string } };
		targetIndex: number;
		SalaryScalelevelsSchemas: DynamicInput[];
		SalaryScaleLevelsListData: SalaryScaleLevel[];
	}): void {
		const currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		const selectedParentLevelUnitId = event?.event?.id;
		const level = SalaryScaleLevelsListData?.[targetIndex + 1];
		if (selectedParentLevelUnitId) {
			SalaryScalelevelsSchemas[targetIndex + 1] = {
				...SalaryScalelevelsSchemas[targetIndex + 1],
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
			index < SalaryScalelevelsSchemas.length;
			index++
		) {
			SalaryScalelevelsSchemas[index] = {
				...SalaryScalelevelsSchemas[index],
				config: {
					isReadOnly: true,
				},
				answer: [],
			};
		}
	}
}
