import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterService } from '../../offer-letter/service/offer-letter.service';
import { OfferLetter, OfferLettersType, OfferLetterVariables } from '@shared/models/offer-letter';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { EditorService } from '@shared/components/editor/editor.service';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { DOC_EXTENSIONS } from '@shared/constants/inputs';
import { Router } from '@angular/router';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { RoutingDocService } from '../../routing-docs/service/routing-doc.service';

@Component({
	selector: 'hyr-submit-offer-letter-form',
	templateUrl: './submit-offer-letter-form.component.html',
	styleUrls: ['./submit-offer-letter-form.component.scss'],
})
export class SubmitOfferLetterFormComponent implements OnChanges {
	@Input() offerType!: OfferLettersType;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() previewClicked = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isLoading = false;
	@Input() action = 'create';
	editorContent = '';
	offerLetterVariables!: OfferLetterVariables[];
	// will be available on update
	@Input() offerLetterNameVal = '';
	@Input() offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_offer_letter',
		placeholder: 'settings.offer_settings.name_offer_letter',
		validation: {
			required: true,
		},
	});

	templateType = new Radio({
		key: 'is_document',
		label: 'settings.offer_settings.offer_type',
		value: false,
		config: {
			values: [
				{
					value: false,
					label: '.text',
				},
				{
					value: true,
					label: '.document',
				},
			],
		},
		validation: { required: true },
	});

	upload: InputBase = new FileUpload({
		key: 'document',
		label: 'settings.offer_settings.offer_letter_document',
		validation: { required: false },
		config: {
			persist: true,
			hideInnerLabel: true,
			accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			extensions: DOC_EXTENSIONS,
			icon: 'upload_file',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
			showPreviewContainer: true,
			showPreviewFile: true,
		},
	});

	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	offerLetterTypeService = {
		[this.OFFER_LETTER_TYPES.OFFER_LETTER]: this.offerLetterService,
		[this.OFFER_LETTER_TYPES.ROUTING_DOCS]: this.routingDocService,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private offerLetterService: OfferLetterService,
		private routingDocService: RoutingDocService,
		public editorService: EditorService,
		private router: Router,
	) {}

	ngOnChanges(): void {
		if (!this.offerLetterVariables) {
			this.getVariables();
		}
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));

		if (this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER) {
			this.formGroup.addControl('is_document', this.inputsGenerator.generateFormControl(this.templateType));
			this.formGroup.addControl('document', this.inputsGenerator.generateFormControl(this.upload));

			if (!this.offerLetterItemDetails.is_document) {
				this.formGroup.get('is_document')?.patchValue(false);
			}
		}

		// fill data in update case
		if (this.offerLetterItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.offerLetterItemDetails.name);
			this.formGroup.patchValue(this.offerLetterItemDetails);
		}
		// fill data in update case
		if (this.offerLetterItemDetails.content) {
			this.editorContent = this.offerLetterItemDetails.content;
		}
	}

	getVariables(): void {
		this.offerLetterService.getVariables().subscribe((data: OfferLetterVariables[]) => {
			this.offerLetterVariables = data.map((item: any) => {
				return {
					_id: item._id,
					name: '${' + item.name + '}',
					description: item.description,
				} as OfferLetterVariables;
			});
		});
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	preview(): void {
		if (this.type?.value) {
			if (this.formGroup?.value?.document) {
				downloadFile(
					apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.formGroup?.value?.document)),
					this.formGroup?.value?.document,
				);
			}
			return;
		}
		this.offerLetterItemDetails.name = this.formGroup.value.name;

		// format preview before to fix bullets directions
		const editorContent = document.createElement('div');
		editorContent.innerHTML = this.editorContent;
		this.offerLetterItemDetails.content = editorContent.innerHTML;
		this.previewClicked.emit();
	}

	onSubmit(): void {
		if (!this.type?.value) {
			this.formGroup.value.content = this.editorContent;
		} else if (this.type?.value) {
			delete this.formGroup.value.content;
		}
		this.formSubmitted.emit(this.formGroup.value);
	}

	get type(): FormControl {
		return this.formGroup.get('is_document') as FormControl;
	}

	goBack(): void {
		this.router.navigate([
			`/admin/offer-settings/${
				this.offerType === this.OFFER_LETTER_TYPES.OFFER_LETTER ? 'offer-letter' : 'routing-docs'
			}`,
		]);
	}
}
