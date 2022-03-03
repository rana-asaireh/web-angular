import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterVariables } from '@shared/models/offer-letter';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { FilesService } from '@shared/services/files.service';
import { EditorService } from '@shared/components/editor/editor.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { OfferLetterService } from '../../../offer-letter/service/offer-letter.service';
import { RoutingDoc } from '@shared/models/routing-doc';

@Component({
	selector: 'hyr-submit-routing-doc-form',
	templateUrl: './submit-routing-doc-form.component.html',
	styleUrls: ['./submit-routing-doc-form.component.scss'],
})
export class SubmitRoutingDocFormComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() previewClicked = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isLoading = false;
	@Input() action = 'create';
	editorContent = '';
	offerLetterVariables!: OfferLetterVariables[];
	// // will be available on update
	// @Input() offerLetterNameVal = '';
	@Input() routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_routing_doc',
		validation: {
			required: true,
		},
	});

	templateType = new Radio({
		key: 'is_document',
		label: 'settings.offer_settings.routing_doc_type',
		value: false,
		config: {
			classes: 'align-items-baseline',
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
		label: 'settings.offer_settings.routing_doc_document',
		validation: { required: false },
		config: {
			persist: true,
			hideInnerLabel: true,
			accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			extensions: ['docx'],
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
			showPreviewContainer: true,
			showPreviewFile: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private offerLetterService: OfferLetterService,
		private fileService: FilesService,
		public editorService: EditorService,
	) {}

	ngOnChanges(): void {
		if (!this.offerLetterVariables) {
			this.getVariables();
		}
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl('is_document', this.inputsGenerator.generateFormControl(this.templateType));
		this.formGroup.addControl('document', this.inputsGenerator.generateFormControl(this.upload));
		// fill data in update case
		if (this.routingDocItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.routingDocItemDetails.name);
			this.formGroup.patchValue(this.routingDocItemDetails);
		}
		// fill data in update case
		if (this.routingDocItemDetails.content) {
			this.editorContent = this.routingDocItemDetails.content;
		}

		if (!this.routingDocItemDetails.is_document) {
			this.formGroup.get('is_document')?.patchValue(false);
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
				this.fileService.getFile(this.formGroup?.value?.document).subscribe(file => {
					downloadFileUsingBlob(this.formGroup?.value?.document || '', file);
				});
			}
			return;
		}
		this.routingDocItemDetails.name = this.formGroup.value.name;

		// // format preview before to fix bullets directions
		// const editorContent = document.createElement('div');
		// editorContent.innerHTML = this.editorContent;
		// this.routingDocItemDetails.content = editorContent.innerHTML;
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
}
