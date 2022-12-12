import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterVariables } from '@shared/models/offer-letter';
import { EditorService } from '@shared/components/editor/editor.service';
import { OfferLetterService } from '../../../offer-letter/service/offer-letter.service';
import { RoutingDoc } from '@shared/models/routing-doc';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_ACTION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-submit-routing-doc-form',
	templateUrl: './submit-routing-doc-form.component.html',
	styleUrls: ['./submit-routing-doc-form.component.scss'],
})
export class SubmitRoutingDocFormComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() isLoading = false;
	@Input() action = INPUT_ACTION.CREATE;
	@Input() routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() previewClicked = new EventEmitter<any>();

	editorContent = '';
	offerLetterVariables!: OfferLetterVariables[];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_routing_doc',
		validation: {
			required: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private offerLetterService: OfferLetterService,
		public editorService: EditorService,
		private toastService: ToastService,
		private translate: TranslateService,
	) {}

	ngOnChanges(): void {
		if (!this.offerLetterVariables) {
			this.getVariables();
		}
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		// fill data in update case
		if (this.routingDocItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.routingDocItemDetails.name);
			this.formGroup.patchValue(this.routingDocItemDetails);
		}
		// fill data in update case
		if (this.routingDocItemDetails.content) {
			this.editorContent = this.routingDocItemDetails.content;
		}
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
		this.routingDocItemDetails.name = this.formGroup.value.name;
		const editorContent = document.createElement('div');
		editorContent.innerHTML = this.editorContent;
		this.routingDocItemDetails.content = editorContent.innerHTML;
		this.previewClicked.emit();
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

	onSubmit(): void {
		if (!this.editorContent) {
			this.toastService.show(this.translate.instant('settings.offer_settings.content_is_required'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		} else {
			this.formGroup.value.content = this.editorContent;
			this.formSubmitted.emit(this.formGroup.value);
		}
	}
	get type(): FormControl {
		return this.formGroup.get('is_document') as FormControl;
	}
}
