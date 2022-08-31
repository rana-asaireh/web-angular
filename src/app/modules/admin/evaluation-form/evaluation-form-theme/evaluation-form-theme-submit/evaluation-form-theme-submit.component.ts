import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { EvaluationFormThemeService } from '../evaluation-form-theme.service';
import { INPUT_ACTION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-evaluation-form-theme-submit',
	templateUrl: './evaluation-form-theme-submit.component.html',
	styleUrls: ['./evaluation-form-theme-submit.component.scss'],
})
export class EvaluationFormThemeSubmitComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	nameInput: DynamicInput = {
		key: 'name',
		placeholder: 'settings.evaluation_form.theme.name',
		label: 'settings.evaluation_form.theme.name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		options: [],
	};
	activeInput: InputBase<boolean> = new Checkbox({
		key: 'active',
		placeholder: '',
		label: '',
		options: [],
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
		validation: {
			required: true,
		},
	});
	contentInput: DynamicInput = {
		key: 'content',
		placeholder: 'settings.evaluation_form.theme.content',
		label: 'settings.evaluation_form.theme.content',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: true,
		},
		options: [],
	};
	action: string = INPUT_ACTION.CREATE;
	themeId?: string;
	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private evaluationFormThemeService: EvaluationFormThemeService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.initForm();
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.themeId = params.get('id') as string;
			if (this.themeId) {
				this.action = INPUT_ACTION.UPDATE;
				this.evaluationFormThemeService.getById(this.themeId).subscribe(data => {
					this.formGroup.patchValue({
						name: data.name,
						content: data.content,
						active: !!data.active,
					});
				});
			} else {
				this.formGroup.patchValue({
					active: false,
				});
			}
		});

		this.formGroup.patchValue({
			active: false,
		});
	}

	initForm(): void {
		this.formGroup.addControl(
			this.activeInput.key,
			this.inputsGeneratorService.generateFormControl(this.activeInput),
		);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		const formValue = this.formGroup.getRawValue();
		if (this.themeId) {
			this.evaluationFormThemeService.update(this.themeId, formValue).subscribe(() => {
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_updated_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				window.history.back();
			});
		} else {
			this.evaluationFormThemeService.create(formValue).subscribe(() => {
				this.toastService.show(
					this.translateService.instant(
						'settings.evaluation_form.theme.evaluation_form_theme_created_successfully',
					),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				window.history.back();
			});
		}
	}
}
