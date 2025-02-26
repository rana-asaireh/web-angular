import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import {
	ALL_OPTIONS_RELATIONS,
	HAS_VALUE_KEY,
	HIRING_PROGRAM_FORMULA_KEY,
	OTHER_OPTIONS_RELATION,
} from '@shared/constants/hiring-program';
import { DROPDOWN_VALUES_INPUTS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import {
	HiringProgramForm,
	HiringProgramList,
	HiringProgramModel,
	HiringProgram,
	MatchingFormula,
} from '@shared/models/hiring-programs.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class HiringProgramService {
	currentUserLanguage = '';
	compareWithJobPostOptions: Option[] = [];
	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.compareWithJobPostOptions = this.getCompareWithJobPostOptions();
	}

	changeSubfieldValidation({
		formGroup,
		isHasValueRelation,
		jobseekerInputSubFields,
	}: {
		formGroup: FormGroup;
		isHasValueRelation: boolean;
		jobseekerInputSubFields?: DynamicInput;
	}): void {
		const subField = formGroup.get('sub_field');
		if (jobseekerInputSubFields?.validations) {
			jobseekerInputSubFields.validations.exists = !isHasValueRelation;
			jobseekerInputSubFields.keyReference = Math.random();
		}
		!isHasValueRelation ? subField?.setValidators([Validators.required]) : subField?.clearValidators();
		subField?.updateValueAndValidity();
	}

	getCompareWithJobPostOptions(): Option[] {
		return [
			{
				_id: 'extra_details.minimum_education',
				option: this.translateService.instant('settings.dropdown_values.minimum_education'),
			},
			{
				_id: 'extra_details.salary_scale_units',
				option: this.translateService.instant('man_power_plan.salary_scale_units'),
			},
			{
				_id: 'extra_details.years_of_experience_from',
				option: this.translateService.instant('man_power_plan.years_of_experience_from'),
			},
			{
				_id: 'extra_details.years_of_experience_to',
				option: this.translateService.instant('man_power_plan.years_of_experience_to'),
			},
		];
	}

	getAllHiringPrograms(
		params: {
			page?: number;
			name?: string;
			status?: FilterStatusOptions;
			limit?: number;
			internal_hiring?: string;
		} = {},
	): Observable<HiringProgramList> {
		return this.http.get<HiringProgramList>(apiPaths.admin.hiringProgram.getAll, {
			params: {
				...params,
			},
		});
	}

	getHiringProgramById({ hiringProgramId }: { hiringProgramId: string }): Observable<HiringProgramModel> {
		return this.http.get<HiringProgramModel>(apiPaths.admin.hiringProgram.getById.replace('{id}', hiringProgramId));
	}

	deleteHiringProgram({ hiringProgram }: { hiringProgram: HiringProgramModel }): Observable<{}> {
		return this.http.delete(apiPaths.admin.hiringProgram.delete.replace('{id}', hiringProgram._id), {
			params: { _restore: hiringProgram.deleted },
		});
	}

	openDeleteModal({ hiringProgram }: { hiringProgram: HiringProgramModel }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.body = this.translateService.instant(
			hiringProgram.deleted
				? 'settings.hiring_program.hiring_program_restore_confirmation'
				: 'settings.hiring_program.hiring_program_delete_confirmation',
		);
		modalReference.componentInstance.header = this.translateService.instant(
			hiringProgram.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
		);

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
			matching_formula: matching_formula.map(
				({ is_relative, is_internal_data_hub, value, compare_from_job_post, ...formula }) => {
					return {
						...formula,
						is_relative: !!is_relative,
						is_internal_data_hub: !!is_internal_data_hub,
						compare_from_job_post: !!compare_from_job_post,
						value: value?.map(item => {
							return item.label || item;
						}),
					};
				},
			),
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
		formGroup.addControl(HIRING_PROGRAM_FORMULA_KEY, new FormArray([]));
		if (hiringProgram?.matching_formula.length) {
			const candidateFormula = formGroup.get(HIRING_PROGRAM_FORMULA_KEY) as FormArray;
			hiringProgram.matching_formula.forEach(_ => {
				candidateFormula.push(new FormGroup({}));
			});
		}
	}

	changeInputsDependingOnMatchingFormula({
		selectedMatchingFormula,
		matchingFormula,
		clearComparisonValue,
	}: {
		selectedMatchingFormula: DynamicInput;
		matchingFormula?: MatchingFormula;
		clearComparisonValue?: boolean;
	}): { relationDropdown: DynamicInput; comparisonValues: DynamicInput } {
		const relationDropdown: DynamicInput = {
			key: 'relation',
			label: 'settings.hiring_program.relation',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: { exists: true },
			options: this.getRelationOptions({ selectedMatchingFormula }),
		};
		const comparisonValues = this.changeHiringProgramFormulaValuesInput({
			selectedMatchingFormula,
			matchingFormula,
		});
		if (matchingFormula) {
			const { relation, value } = matchingFormula;
			relationDropdown.answer = [relation];
			comparisonValues.answer = clearComparisonValue ? undefined : value;
		}

		return { relationDropdown, comparisonValues };
	}

	changeHiringProgramFormulaValuesInput({
		selectedMatchingFormula,
		matchingFormula,
	}: {
		selectedMatchingFormula: DynamicInput;
		matchingFormula?: MatchingFormula;
	}): DynamicInput {
		const comparisonValues: DynamicInput = {
			...selectedMatchingFormula,
			key: 'value',
			label: 'settings.hiring_program.comparison_values',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: { exists: true },
		};
		const isDropdown = [INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
			selectedMatchingFormula.type,
		);
		comparisonValues.config = {
			...comparisonValues.config,
			addTag: !isDropdown,
			isReadOnly: false,
			isDisabled: false,
			multiple: true,
			translationsPrefix: '',
		};
		this.changeComparisonValuesTypeDependingOnComparisonWithJobPost({
			comparisonValuesInput: comparisonValues,
			selectedMatchingFormula,
			compareWithJobPostValue: !!matchingFormula?.compare_from_job_post,
		});
		comparisonValues.keyReference = Math.random();

		return comparisonValues;
	}

	changeComparisonValuesTypeDependingOnComparisonWithJobPost({
		comparisonValuesInput,
		selectedMatchingFormula,
		compareWithJobPostValue,
	}: {
		comparisonValuesInput: DynamicInput;
		selectedMatchingFormula: DynamicInput;
		compareWithJobPostValue: boolean;
	}): void {
		comparisonValuesInput.type = compareWithJobPostValue
			? INPUT_BUILDER_TYPES.DROPDOWN_LIST
			: selectedMatchingFormula.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES
			? INPUT_BUILDER_TYPES.DROPDOWN_VALUES
			: INPUT_BUILDER_TYPES.DROPDOWN_LIST;

		if (compareWithJobPostValue) {
			comparisonValuesInput.options = this.compareWithJobPostOptions;
		}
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

	getHiringProgramInput({ hiringPrograms }: { hiringPrograms: HiringProgramModel[] }): DynamicInput {
		return {
			key: 'hiring_program',
			label: 'settings.hiring_program.hiring_program',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.getHiringProgramOptions({ hiringPrograms }),
		};
	}

	getHiringProgramOptions({ hiringPrograms }: { hiringPrograms: HiringProgramModel[] }): Option[] {
		return hiringPrograms.map(({ _id, translations }) => {
			return { _id, option: translations?.[this.currentUserLanguage]?.name };
		});
	}

	initializeJobseekerFieldDropdown({
		jobseekerFieldsList,
		answer,
	}: {
		jobseekerFieldsList: DynamicInput[];
		answer?: string;
	}): DynamicInput {
		const options = this.getInputOptions({ inputs: jobseekerFieldsList });
		return {
			key: 'field',
			label: 'settings.hiring_program.candidate_matching_formula',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options,
			validations: { exists: true },
			answer: [answer || ''],
		};
	}
	initializeJobseekerSubFieldDropdown({
		selectedMatchingFormula,
		answer,
		isHasValueRelationSelected,
	}: {
		selectedMatchingFormula: DynamicInput;
		answer?: string;
		isHasValueRelationSelected: boolean;
	}): DynamicInput {
		const options = this.getSubInputOptions({ inputs: selectedMatchingFormula.children || [] });
		return {
			key: 'sub_field',
			label: 'settings.hiring_program.sub_field',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options,
			validations: { exists: !isHasValueRelationSelected },
			config: { removeControllerOnDestroy: true },
			answer: [answer || ''],
		};
	}

	checkIfHasValueRelationSelected({
		formGroup,
		matchingFormula,
	}: {
		formGroup: FormGroup;
		matchingFormula?: MatchingFormula;
	}): boolean {
		return formGroup?.value?.relation ?? matchingFormula?.relation === HAS_VALUE_KEY;
	}

	getInputOptions({ inputs }: { inputs: DynamicInput[] }): Option[] {
		return inputs.map(({ _id = '', label }) => {
			return { _id, option: this.translateService.instant(label) };
		});
	}
	getSubInputOptions({ inputs }: { inputs: DynamicInput[] }): Option[] {
		return inputs
			.filter(({ type }) => type !== INPUT_BUILDER_TYPES.UPLOAD)
			.map(({ key = '', label }) => {
				return { _id: key, option: this.translateService.instant(label) };
			});
	}

	initializeRelationDropdown({ answer }: { answer?: string }): DynamicInput {
		return {
			key: 'relation',
			label: 'settings.hiring_program.relation',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: { exists: true },
			options: [],
			config: {
				currentOption: [
					{
						key: HAS_VALUE_KEY,
						value: 'settings.form_builder.has_value',
					},
				],
			},
			answer: [answer || ''],
		};
	}
	initializeIsInternalDataHubCheckbox({ value }: { value: boolean }): DynamicInput {
		return {
			key: 'is_internal_data_hub',
			label: 'settings.hiring_program.is_internal_data_hub',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: { hideTopLabel: true },
			value,
		};
	}
	initializeIsRelativeCheckbox({ value }: { value: boolean }): DynamicInput {
		return {
			key: 'is_relative',
			label: 'settings.hiring_program.is_relative',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: { hideTopLabel: true, removeControllerOnDestroy: true },
			value,
		};
	}

	initializeCompareWithJobPostCheckbox({ value }: { value: boolean }): DynamicInput {
		return {
			key: 'compare_from_job_post',
			label: 'settings.hiring_program.compare_from_job_post',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: { hideTopLabel: true, removeControllerOnDestroy: true },
			value,
		};
	}
}
