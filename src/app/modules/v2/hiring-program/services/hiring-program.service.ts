import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ALL_OPTIONS_RELATIONS, CANDIDATE_FORMULA_KEY, OTHER_OPTIONS_RELATION } from '@shared/constants/hiring-program';
import { DROPDOWN_VALUES_INPUTS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import {
	HiringProgramForm,
	HiringProgramList,
	HiringProgramModel,
	HiringProgram,
} from '@shared/models/hiring-programs.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class HiringProgramService {
	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	getAllHiringPrograms(
		params: {
			page?: number;
			name?: string;
			status?: FilterStatusOptions;
			limit?: number;
			internal_hiring?: string;
		} = {},
	): Observable<HiringProgramList> {
		return this.http.get(apiPaths.admin.hiringProgram.getAll, {
			params: {
				...params,
			},
		}) as Observable<HiringProgramList>;
	}

	getHiringProgramById({ hiringProgramId }: { hiringProgramId: string }): Observable<HiringProgramModel> {
		return this.http.get<HiringProgramModel>(apiPaths.admin.hiringProgram.getById.replace('{id}', hiringProgramId));
	}

	deleteHiringProgram({ hiringProgram }: { hiringProgram: HiringProgramModel }): Observable<{}> {
		return this.http.delete(apiPaths.admin.hiringProgram.delete.replace('{id}', hiringProgram._id), {
			params: { restore: hiringProgram.deleted },
		});
	}

	openDeleteModal({ hiringProgram }: { hiringProgram: HiringProgramModel }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		if (hiringProgram.deleted) {
			// restore
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_restore_confirmation',
			);
			modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			// delete
			modalReference.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_delete_confirmation',
			);
			modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		}
		return modalReference;
	}

	showDeletionToastMessage({ restore }: { restore: boolean }): void {
		const message = restore
			? 'settings.hiring_program.hiring_program_restored_successfully'
			: 'settings.hiring_program.hiring_program_deleted_successfully';

		this.toastService.showToastMessage({ message });
	}

	createHiringProgram({ hiringProgramForm }: { hiringProgramForm: HiringProgramForm }): Observable<{}> {
		const payload: HiringProgram = this.preparePayload({ hiringProgramForm });
		return this.http.post(apiPaths.admin.hiringProgram.create, payload);
	}

	updateHiringProgram({
		jobseekerId,
		hiringProgramForm,
	}: {
		jobseekerId: string;
		hiringProgramForm: HiringProgramForm;
	}): Observable<{}> {
		const payload: HiringProgram = this.preparePayload({ hiringProgramForm });
		return this.http.put(apiPaths.admin.hiringProgram.update.replace('{id}', jobseekerId), payload);
	}

	preparePayload({ hiringProgramForm }: { hiringProgramForm: HiringProgramForm }): HiringProgram {
		const { arabicName, englishName, internal_hiring, stage_template, matching_formula } = hiringProgramForm;
		return {
			name: englishName,
			internal_hiring,
			stage_template,
			translations: { AR: { name: arabicName }, EN: { name: englishName } },
			matching_formula: matching_formula.map(formula => {
				return {
					...formula,
					is_relative: !!formula.is_relative,
					is_internal: !!formula.is_internal,
					value: formula.value.map(value => {
						return value.label || value;
					}),
				};
			}),
		};
	}

	patchFormValues({ formGroup, hiringProgram }: { formGroup: FormGroup; hiringProgram: HiringProgramModel }): void {
		const { translations, stage_template, internal_hiring } = hiringProgram || {};
		formGroup.patchValue({
			englishName: translations?.EN?.name,
			arabicName: translations?.AR?.name,
			internal_hiring,
			stage_template,
		});
	}

	buildCandidateFormulaForm({
		hiringProgram,
		formGroup,
	}: {
		hiringProgram?: HiringProgramModel;
		formGroup: FormGroup;
	}): void {
		formGroup.addControl(CANDIDATE_FORMULA_KEY, new FormArray([]));
		if (hiringProgram?.matching_formula.length) {
			const candidateFormula = formGroup.get(CANDIDATE_FORMULA_KEY) as FormArray;
			hiringProgram.matching_formula.forEach(_ => {
				candidateFormula.push(new FormGroup({}));
			});
		}
	}

	changeInputsDependingOnMatchingFormula({
		selectedMatchingFormula,
	}: {
		selectedMatchingFormula: DynamicInput;
	}): { relationInput: DynamicInput; candidateFormulaValues: DynamicInput } {
		const relationInput: DynamicInput = {
			key: 'relation',
			label: 'settings.hiring_program.relation',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: { exists: true },
			options: this.getRelationOptions({ selectedMatchingFormula }),
		};
		const candidateFormulaValues = this.changeCandidateFormulaValuesInput({ selectedMatchingFormula });

		return { relationInput, candidateFormulaValues };
	}

	changeCandidateFormulaValuesInput({
		selectedMatchingFormula,
	}: {
		selectedMatchingFormula: DynamicInput;
	}): DynamicInput {
		const candidateFormulaValues: DynamicInput = {
			...selectedMatchingFormula,
			key: 'value',
			label: 'settings.hiring_program.data',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: { exists: true },
		};
		const isDropdown = [INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
			selectedMatchingFormula.type,
		);
		if (candidateFormulaValues.config) {
			candidateFormulaValues.config.addTag = !isDropdown;
		} else {
			candidateFormulaValues.config = {
				addTag: !isDropdown,
			};
		}
		const candidateFormulaValuesConfig = candidateFormulaValues.config;
		candidateFormulaValuesConfig.isReadOnly = false;
		candidateFormulaValuesConfig.isDisabled = false;
		candidateFormulaValuesConfig.multiple = true;
		candidateFormulaValuesConfig.translationsPrefix = '';

		candidateFormulaValues.type =
			selectedMatchingFormula.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
				? INPUT_BUILDER_TYPES.DROPDOWN_VALUES
				: INPUT_BUILDER_TYPES.DROPDOWN_LIST;

		return candidateFormulaValues;
	}

	getRelationOptions({ selectedMatchingFormula }: { selectedMatchingFormula: DynamicInput }): Option[] {
		const isNumber = selectedMatchingFormula.validations?.isFloat;
		const isDate = selectedMatchingFormula.type === INPUT_BUILDER_TYPES.DATE;
		const isDropdownAndHasOrder =
			selectedMatchingFormula.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES &&
			[DROPDOWN_VALUES_INPUTS.EDUCATION_LEVELS, DROPDOWN_VALUES_INPUTS.EXPERIENCE_LEVELS].includes(
				(selectedMatchingFormula?.dropdown_values_key as DROPDOWN_VALUES_INPUTS) || '',
			);

		if (isNumber || isDropdownAndHasOrder || isDate) {
			return ALL_OPTIONS_RELATIONS;
		}
		return OTHER_OPTIONS_RELATION;
	}
}
