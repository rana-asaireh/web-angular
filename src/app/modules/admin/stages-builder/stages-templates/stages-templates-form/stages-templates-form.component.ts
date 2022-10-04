import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { StageTemplate } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { StagesBuilderService } from '../../stages-builder.service';

@Component({
	selector: 'hyr-stages-templates-form',
	templateUrl: './stages-templates-form.component.html',
	styleUrls: ['./stages-templates-form.component.scss'],
})
export class StagesTemplatesFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	arName: DynamicInput = {
		key: 'ar',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.stages_builder.templates.ar_name',
		validations: {
			exists: true,
		},
		config: {
			classes: 'mb-3',
		},
	};
	enName: DynamicInput = {
		key: 'en',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.stages_builder.templates.en_name',
		validations: {
			exists: true,
		},
		config: {
			classes: 'mb-3',
		},
	};
	templateId?: string;

	constructor(
		private route: ActivatedRoute,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe(params => {
			this.templateId = params.get('templateId') || '';
			this.loadTemplateData();
		});
	}

	loadTemplateData(): void {
		this.stagesBuilderService.getTemplateById(this.templateId || '').subscribe((data: StageTemplate) => {
			this.formGroup.patchValue({
				ar: data?.translations?.AR?.name,
				en: data?.translations?.EN?.name,
			});
		});
	}

	updateTemplate(): void {
		const formValue = {
			name: this.formGroup.value.en || this.formGroup.value.ar,
			translations: {
				EN: {
					name: this.formGroup.value.en,
				},
				AR: {
					name: this.formGroup.value.ar,
				},
			},
		};

		this.stagesBuilderService.updateTemplate(this.templateId || '', formValue).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.stages_builder.templates.template_updated_msg'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		});
	}
}
