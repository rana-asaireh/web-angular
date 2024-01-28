import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { SurveyLayout } from '@shared/models/survey-layout.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { SurveyLayoutService } from '../../service/survey-layout.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { SurveyLayoutPreviewModalComponent } from './survey-layout-preview/survey-layout-preview-modal/survey-layout-preview-modal.component';

@Component({
	selector: 'hyr-survey-layout-editor',
	templateUrl: './survey-layout-editor.component.html',
	styleUrls: ['./survey-layout-editor.component.scss'],
})
export class SurveyLayoutEditorComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	layoutVariables = ['${logo}', '${company_name}', '${content}'];
	editorContent = '';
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

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private surveyLayoutService: SurveyLayoutService,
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
		this.surveyLayoutService.getLayout(id).subscribe(data => {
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

	preview(): void {
		const modal = this.modalService.open(SurveyLayoutPreviewModalComponent, { size: 'xl', centered: true });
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
					{ classname: 'bg-danger text-light' },
				);
				return;
			}
			if (this.layoutId) {
				// update
				this.updateSurveyLayout(this.layoutId);
			} else {
				// create
				this.createSurveyLayout();
			}
		}
	}

	createSurveyLayout(): void {
		this.isLoading = true;
		const surveyLayout: SurveyLayout = {
			name: this.formGroup.value.name,
			content: this.editorContent,
			active: this.formGroup.value.active || false,
			variables: this.layoutVariables,
		};
		this.surveyLayoutService.createLayout(surveyLayout).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_layout_created_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.router.navigate(['/admin/survey-builder/layout']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	updateSurveyLayout(id: string): void {
		this.isLoading = true;
		const layoutData: SurveyLayout = {
			name: this.formGroup.value.name,
			content: this.editorContent,
			active: this.formGroup.value.active || false,
			variables: this.layoutVariables,
		};
		this.surveyLayoutService.updateLayout(id, layoutData).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.survey.survey_layout_updated_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.router.navigate(['/admin/survey-builder/layout']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
