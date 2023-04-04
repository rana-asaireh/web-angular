import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { FilterOptions } from '@shared/models/salary-scale';
import { SalaryRange, SalaryScaleLevel, SalaryRangeUnit } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';
import { FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Injectable({
	providedIn: 'root',
})
export class SalaryRangeService {
	constructor(private httpClient: HttpClient, private inputsGenerator: InputsGeneratorService) {}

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

	onLevelChanged({
		levels,
		index,
		levelSchemas,
		formGroup,
	}: {
		levels: SalaryScaleLevel[];
		levelSchemas: Dropdown<{}>[];
		formGroup: FormGroup;
		index: number;
	}): Dropdown<{}>[] {
		for (let i = index; i < levels.length - 1; i++) {
			if (!formGroup.controls[this.getLevelControlName(levels[i])]?.value) {
				formGroup.controls[this.getLevelControlName(levels[i + 1])]?.reset();
			}
			levelSchemas[i + 1] = {
				...levelSchemas[i + 1],
				config: {
					...levelSchemas[i + 1].config,
					isReadOnly: !formGroup.controls[this.getLevelControlName(levels[i])]?.value,
				},
			};
		}

		return levelSchemas;
	}

	generateSalaryScaleUnitsFromData({
		levels,
		formGroup,
		levelSchemas,
		selectedUnits,
	}: {
		levels: SalaryScaleLevel[];
		formGroup: FormGroup;
		levelSchemas: Dropdown<{}>[];
		selectedUnits: SalaryRangeUnit[];
	}): { [key in string]: string } {
		const formData = {};
		levels.forEach((level, index) => {
			formData[this.getLevelControlName(level)] = selectedUnits?.find(unit => unit.level === level._id)?._id;
			if (
				formData[this.getLevelControlName(level)] &&
				levels[index + 1] &&
				formGroup.controls[this.getLevelControlName(levels[index + 1])]
			) {
				(levelSchemas[index + 1].config || {}).isReadOnly = false;
			}
		});
		return formData;
	}

	createNew(salaryRang: SalaryRange): Observable<any> {
		return this.httpClient.post(`${apiPaths.admin.offerSettings.createSalaryRange}`, salaryRang);
	}

	update(salaryRang: SalaryRange): Observable<any> {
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

	getSalaryRanges(options: FilterOptions): Observable<any> {
		return this.httpClient.get(`${apiPaths.admin.offerSettings.getSalaryRange}?page=${options?.page || '1'}
		${options.name ? '&unit_name=' + encodeURIComponent(options.name) : ''}${
			options.rangeFrom ? '&range_from=' + encodeURIComponent(options.rangeFrom) : ''
		}
		${options.rangeTo ? '&range_to=' + encodeURIComponent(options.rangeTo) : ''}`);
	}
}
