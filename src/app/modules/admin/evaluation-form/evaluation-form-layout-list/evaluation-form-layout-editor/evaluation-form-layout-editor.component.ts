import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { EvaluationFormLayoutService } from '../evaluation-form-layout.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { EvaluationFormLayout } from '@shared/models/evaluation-form-layout.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { EvaluationFormLayoutPreviewModalComponent } from './evaluation-form-layout-preview-modal/evaluation-form-layout-preview-modal.component';

@Component({
	selector: 'hyr-evaluation-form-layout-editor',
	templateUrl: './evaluation-form-layout-editor.component.html',
	styleUrls: ['./evaluation-form-layout-editor.component.scss'],
})
export class EvaluationFormLayoutEditorComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	layoutVariables = [
		'${logo}',
		'${company_name}',
		'${content}',
		'${candidate_name}',
		'${candidate_reference_no}',
		'${interviewers}',
		'${list_of_approvers}',
		'${Saudi_ID}',
		'${position_id}',
		'${position_title}',
		'${level}',
		'${Job_Title}',
		'${Department}',
		'${Sector}',
		'${Job_Grade}',
		'${Candidate_Application_Id}',
	];
	layoutName: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.theme.name_of_layout_v1',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
	});
	activeCheckbox = new Checkbox({
		key: 'active',
		label: 'settings.theme.active',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			additionalClasses: 'd-flex justify-content-end',
		},
	});
	layoutId = '';
	isLoading = false;

	editorInput: DynamicInput = {
		key: 'content',
		label: '',
		type: INPUT_BUILDER_TYPES.EDITOR,
		validations: { exists: true },
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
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
	}

	getLayout(id: string): void {
		this.evaluationFormLayoutService.getLayout(id).subscribe(({ name, active, content }) => {
			this.formGroup.patchValue({
				name,
				active,
				content,
			});
		});
	}

	preview(): void {
		const modal = this.modalService.open(EvaluationFormLayoutPreviewModalComponent, {
			centered: true,
			scrollable: true,
			size: 'xl',
		});
		modal.componentInstance.content = this.formGroup.value.content;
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
		const { name, content, active } = this.formGroup.value;
		const evaluationFormLayout: EvaluationFormLayout = {
			name,
			content,
			active: active || false,
			variables: this.layoutVariables,
		};
		this.isLoading = true;
		this.evaluationFormLayoutService.createLayout(evaluationFormLayout).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.theme.evaluation_form_layout_created_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.router.navigate(['/admin/evaluation-form/layout']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	updateEvaluationFormLayout(id: string): void {
		const { name, content, active } = this.formGroup.value;
		const layoutData: EvaluationFormLayout = {
			name,
			content,
			active: active || false,
			variables: this.layoutVariables,
		};
		this.isLoading = true;
		this.evaluationFormLayoutService.updateLayout(id, layoutData).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.theme.evaluation_form_layout_updated_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.router.navigate(['/admin/evaluation-form/layout']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
