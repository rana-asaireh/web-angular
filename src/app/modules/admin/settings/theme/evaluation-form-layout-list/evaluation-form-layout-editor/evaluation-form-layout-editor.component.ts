import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EvaluationFormLayoutPreviewComponent } from './evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { Router } from '@angular/router';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EvaluationFormLayoutService } from '../evaluation-form-layout.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { EvaluationFormLayout } from '@shared/models/evaluation-form-layout.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';

@Component({
	selector: 'hyr-evaluation-form-layout-editor',
	templateUrl: './evaluation-form-layout-editor.component.html',
	styleUrls: ['./evaluation-form-layout-editor.component.scss'],
})
export class EvaluationFormLayoutEditorComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	layoutVariables = ['${logo}', '${company_name}', '${content}'];
	editorContent = '';
	editMode = false;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.theme.name_of_layout',
		placeholder: 'settings.theme.name_of_layout',
		validation: {
			required: true,
		},
	});
	activeCheckbox = new Checkbox({
		key: 'active',
		label: '',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			additionalClasses: 'd-flex justify-content-end',
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private location: Location,
		private modalService: NgbModal,
		private router: Router,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl(this.name.key, this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl(
			this.activeCheckbox.key,
			this.inputsGenerator.generateFormControl(this.activeCheckbox),
		);
		this.editMode = this.router.url.includes('update');
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	goBack(): void {
		this.location.back();
	}

	preview(): void {
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, { size: 'xl' });
		modal.componentInstance.content = this.editorContent;
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	createEvaluationFormLayout(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			const evaluationFormLayout: EvaluationFormLayout = {
				name: this.formGroup.value.name,
				content: this.editorContent,
				active: this.formGroup.value.active || false,
				variables: this.layoutVariables,
			};
			this.evaluationFormLayoutService.createLayout(evaluationFormLayout).subscribe(() => {
				this.toastService.show(
					this.translateService.instant('settings.theme.evaluation_form_layout_created_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
				// TODO: redirect to layout list
				// setTimeout(() => {
				// 	this.router.navigate(['/admin/settings/theme']);
				// }, REDIRECT_AFTER_TIME);
			});
		}
	}
}
