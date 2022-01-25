import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { DynamicDocument, DynamicDocumentVariable } from '@shared/models/dynamic-document.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicDocumentService } from '../dynamic-document.service';

@Component({
	selector: 'hyr-submit-dynamic-document',
	templateUrl: './submit-dynamic-document.component.html',
	styleUrls: ['./submit-dynamic-document.component.scss'],
})
export class SubmitDynamicDocumentComponent implements OnInit {
	action = 'create';
	isLoading = false;
	dynamicDocument!: DynamicDocument;
	formGroup: FormGroup = new FormGroup({});
	editorContent = '';
	dynamicDocumentVariables: DynamicDocumentVariable[] = [];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.dynamic_document.name',
		placeholder: 'settings.dynamic_document.name',
		validation: {
			required: true,
		},
	});

	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private toastService: ToastService,
		private translateService: TranslateService,
		private inputsGenerator: InputsGeneratorService,
		private dynamicDocumentService: DynamicDocumentService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getVariables();
		const id = this.activatedRoute.snapshot.paramMap.get('id');
		if (id) {
			this.dynamicDocumentService.getById(id).subscribe((data: DynamicDocument) => {
				this.dynamicDocument = data;
				if (this.dynamicDocument) {
					this.formGroup.patchValue({
						...this.dynamicDocument,
					});
				}
				this.editorContent = this.dynamicDocument?.content || '';
				this.action = 'update';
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
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	submitForm(): void {
		this.formGroup.value.content = this.editorContent;
		this.isLoading = true;
		if (this.action === 'create') {
			this.dynamicDocumentService.createDocument(this.formGroup.value).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.new_offer_letter_added_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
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
						this.translateService.instant('settings.offer_settings.offer_letter_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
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
