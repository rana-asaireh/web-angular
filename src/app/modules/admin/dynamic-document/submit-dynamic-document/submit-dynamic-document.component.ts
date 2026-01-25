import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicDocument, DynamicDocumentVariable } from '@shared/models/dynamic-document.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicDocumentService } from '../dynamic-document.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-submit-dynamic-document',
	templateUrl: './submit-dynamic-document.component.html',
	styleUrls: ['./submit-dynamic-document.component.scss'],
})
export class SubmitDynamicDocumentComponent implements OnInit {
	isLoading = false;
	dynamicDocument!: DynamicDocument;
	formGroup: FormGroup = new FormGroup({});
	dynamicDocumentVariables: DynamicDocumentVariable[] = [];
	checklistVariables: string[] = [];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.dynamic_document.name',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
	});
	editorInput: DynamicInput = {
		key: 'content',
		label: '',
		type: INPUT_BUILDER_TYPES.EDITOR,
		validations: { exists: true },
	};

	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
		private inputsGenerator: InputsGeneratorService,
		private dynamicDocumentService: DynamicDocumentService,
		private stagesBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getVariables();
		const id = this.activatedRoute.snapshot.paramMap.get('id');
		if (id) {
			this.dynamicDocumentService.getById(id).subscribe((data: DynamicDocument) => {
				this.dynamicDocument = data;
				this.fillFormValues();
			});
		}
	}

	initializeForm(): void {
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
	}

	getVariables(): void {
		this.dynamicDocumentService.getVariables().subscribe((data: DynamicDocumentVariable[]) => {
			this.dynamicDocumentVariables = data;
		});

		this.stagesBuilderService.getChecklistVariables().subscribe((data: string[]) => {
			this.checklistVariables = data;
		});
	}

	fillFormValues(): void {
		if (this.dynamicDocument) {
			this.formGroup.patchValue({
				...this.dynamicDocument,
			});
		}
	}

	submitForm(): void {
		this.isLoading = true;
		if (!this.dynamicDocument?._id) {
			this.dynamicDocumentService.createDocument(this.formGroup.value).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant(
							'settings.dynamic_document.dynamic_document_created_successfully',
						),
						{
							classname: 'bg-success text-light',
						},
					);
					this.isLoading = false;
					this.router.navigate(['/admin/dynamic-documents']);
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.dynamicDocumentService.updateDocument(this.dynamicDocument._id, this.formGroup.value).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant(
							'settings.dynamic_document.dynamic_document_updated_successfully',
						),
						{
							classname: 'bg-success text-light',
						},
					);
					this.isLoading = false;
					this.router.navigate(['/admin/dynamic-documents']);
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	goBack(): void {
		this.router.navigate(['/admin/dynamic-documents']);
	}
}
