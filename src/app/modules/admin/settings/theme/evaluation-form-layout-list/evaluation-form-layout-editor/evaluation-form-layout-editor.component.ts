import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EvaluationFormLayoutPreviewComponent } from './evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EvaluationFormLayoutService } from '../evaluation-form-layout.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { EvaluationFormLayout } from '@shared/models/evaluation-form-layout.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';

@Component({
	selector: 'hyr-evaluation-form-layout-editor',
	templateUrl: './evaluation-form-layout-editor.component.html',
	styleUrls: ['./evaluation-form-layout-editor.component.scss'],
})
export class EvaluationFormLayoutEditorComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	layoutVariables = ['${logo}', '${company_name}', '${content}'];
	editorContent = '';
	layoutName: InputBase<string> = new TextBox({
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
	generalStyles = new TextArea({
		key: 'styles',
		label: 'settings.theme.general_styles',
		config: {
			rows: 2,
		},
	});
	logoStyles = new TextArea({
		key: 'styles',
		label: 'settings.theme.logo_styles',
		config: {
			rows: 2,
		},
	});
	contentStyles = new TextArea({
		key: 'styles',
		label: 'settings.theme.content_styles',
		config: {
			rows: 2,
		},
	});
	layoutId = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private location: Location,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.layoutId = params.get('id') as string;
			if (this.layoutId) {
				this.getLayout(this.layoutId);
			}
		});
	}

	initializeForm(): void {
		this.formGroup.addControl(this.layoutName.key, this.inputsGenerator.generateFormControl(this.layoutName));
		this.formGroup.addControl(
			this.activeCheckbox.key,
			this.inputsGenerator.generateFormControl(this.activeCheckbox),
		);
		this.formGroup.addControl(this.generalStyles.key, this.inputsGenerator.generateFormControl(this.generalStyles));
		this.formGroup.addControl(this.logoStyles.key, this.inputsGenerator.generateFormControl(this.logoStyles));
		this.formGroup.addControl(this.contentStyles.key, this.inputsGenerator.generateFormControl(this.contentStyles));
	}

	getLayout(id: string): void {
		this.evaluationFormLayoutService.getLayout(id).subscribe(data => {
			this.formGroup.patchValue({
				name: data.name,
				active: data.active,
			});
			this.editorContent = data.content;
		});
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

	onSave(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			if (!this.editorContent) {
				this.toastService.show(
					this.translateService.instant('settings.theme.please_fill_in_the_layout_editor'),
					{ classname: 'bg-danger text-light', delay: TOAST_DEFAULT_DELAY },
				);
				return;
			}
			if (this.layoutId) {
				// update
				this.updateEvaluationFormLayout(this.layoutId);
			} else {
				// create
				this.createEvaluationFormLayout();
			}
		}
	}

	createEvaluationFormLayout(): void {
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
			setTimeout(() => {
				this.router.navigate(['/admin/settings/theme'], {
					queryParams: { selected_tab: 'evaluation_form_layouts' },
				});
			}, REDIRECT_AFTER_TIME);
		});
	}

	updateEvaluationFormLayout(id: string): void {
		const layoutData: EvaluationFormLayout = {
			name: this.formGroup.value.name,
			content: this.editorContent,
			active: this.formGroup.value.active || false,
			variables: this.layoutVariables,
		};
		this.evaluationFormLayoutService.updateLayout(id, layoutData).subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.theme.evaluation_form_layout_updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			setTimeout(() => {
				this.router.navigate(['/admin/settings/theme'], {
					queryParams: { selected_tab: 'evaluation_form_layouts' },
				});
			}, REDIRECT_AFTER_TIME);
		});
	}
}
