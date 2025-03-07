import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HiringProgramModel } from '@shared/models/hiring-programs.model';
import { HiringProgramService } from '../../services/hiring-program.service';
import { FormArray, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { FieldsBuilderService } from '@modules/technical-settings/form-builder/services/fields-builder.service';
import { combineLatest } from 'rxjs';
import { HIRING_PROGRAM_FORMULA_KEY } from '@shared/constants/hiring-program';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DROPDOWN_VALUES_KEYS } from '@shared/constants/dynamic-input-options';

@Component({
	selector: 'hyr-hiring-program',
	templateUrl: './hiring-program-form.component.html',
	styleUrls: ['./hiring-program-form.component.scss'],
})
export class HiringProgramFormComponent implements OnInit {
	hiringProgram!: HiringProgramModel;
	formGroup = new FormGroup({});
	hiringProgramId = '';
	jobseekerFieldsList: DynamicInput[] = [];
	isStageTemplateEnabled = false;
	englishNameInput: DynamicInput = {
		key: 'englishName',
		label: 'settings.hiring_program.english_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};

	arabicNameInput: DynamicInput = {
		key: 'arabicName',
		label: 'settings.hiring_program.arabic_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	internalTypeInput: DynamicInput = {
		key: 'internal_hiring',
		label: 'settings.hiring_program.internal_hiring',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: { exists: true },
		options: [
			{
				_id: 'yes',
				option: 'yes',
				label: 'settings.hiring_program.yes',
			},
			{
				_id: 'no',
				option: 'no',
				label: 'settings.hiring_program.no',
			},
			{
				_id: 'both',
				option: 'both',
				label: 'settings.hiring_program.both',
			},
		],
	};

	stageTemplate: DynamicInput = {
		key: 'stage_template',
		label: 'settings.hiring_program.stage_template',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES_KEYS.STAGE_TEMPLATE,
		config: { removeControllerOnDestroy: true },
	};

	constructor(
		private activatedRoute: ActivatedRoute,
		private hiringProgramService: HiringProgramService,
		private toastService: ToastService,
		private router: Router,
		private acitvatedRoute: ActivatedRoute,
		private fieldsBuilderService: FieldsBuilderService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isStageTemplateEnabled = this.websiteSettingsService.getWebsiteSettings()?.stage_templates_enabled;
		this.hiringProgramId = this.activatedRoute.snapshot.paramMap.get('id') || '';
		this.hiringProgramService.buildCandidateFormulaForm({ formGroup: this.formGroup });
		if (this.hiringProgramId) {
			this.loadApis();
		} else {
			this.getAvailableInputsList();
			this.hiringProgramService.buildCandidateFormulaForm({ formGroup: this.formGroup });
		}
	}

	loadApis(): void {
		combineLatest([
			this.hiringProgramService.getHiringProgramById({ hiringProgramId: this.hiringProgramId }),
			this.fieldsBuilderService.getAvailableInputsList({ limit: 1000, with_upload: false }),
		]).subscribe(([hiringProgram, inputsList]) => {
			this.jobseekerFieldsList = inputsList?.docs || [];
			this.hiringProgram = hiringProgram;
			this.hiringProgramService.buildCandidateFormulaForm({
				formGroup: this.formGroup,
				hiringProgram: this.hiringProgram,
			});
			this.hiringProgramService.patchFormValues({ formGroup: this.formGroup, hiringProgram });
		});
	}

	getAvailableInputsList(): void {
		this.fieldsBuilderService.getAvailableInputsList({ limit: 1000, with_upload: true }).subscribe(inputsList => {
			this.jobseekerFieldsList = inputsList?.docs || [];
		});
	}

	get hiringProgramFormulasList(): FormArray {
		return this.formGroup.get(HIRING_PROGRAM_FORMULA_KEY) as FormArray;
	}
	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		if (this.hiringProgramId) {
			this.updateHiringProgram();
		} else {
			this.createHiringProgram();
		}
	}

	createHiringProgram() {
		this.hiringProgramService.createHiringProgram({ hiringProgramForm: this.formGroup.value }).subscribe(() => {
			this.navigateAfterSubmit({ message: 'settings.hiring_program.hiring_program_created_successfully' });
		});
	}

	updateHiringProgram() {
		this.hiringProgramService
			.updateHiringProgram({ jobseekerId: this.hiringProgramId, hiringProgramForm: this.formGroup.value })
			.subscribe(() => {
				this.navigateAfterSubmit({
					message: 'settings.hiring_program.hiring_program_updated_successfully',
				});
			});
	}

	get hiringProgramFormulasListControls(): FormGroup[] {
		return this.hiringProgramFormulasList.controls as FormGroup[];
	}

	addCandidateFormulaLevel(): void {
		const hiringProgramFormulasListFormArray = this.hiringProgramFormulasList;
		hiringProgramFormulasListFormArray.markAllAsTouched();
		if (hiringProgramFormulasListFormArray.valid) {
			hiringProgramFormulasListFormArray.push(new FormGroup({}));
		}
	}

	navigateAfterSubmit({ message }: { message: string }): void {
		this.toastService.showToastMessage({ message });
		setTimeout(() => {
			this.router.navigate(['admin/hiring-program'], { queryParams: this.acitvatedRoute.snapshot.queryParams });
		}, REDIRECT_AFTER_TIME);
	}

	removeHiringProgramFormula({ index }: { index: number }): void {
		this.hiringProgram?.matching_formula?.splice(index);
		this.hiringProgramFormulasList.removeAt(index);
	}
}
