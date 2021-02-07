import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../../shared/components/form-inputs/components/text-box/text-box';
import { ALERT_TYPES } from '../../../../../../shared/components/alert/alert.component';
import { InputsGeneratorService } from '../../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterService } from '../../service/offer-letter.service';
import { OfferLetter, OfferLetterVariables } from '../../../../../../shared/models/offer-letter';

@Component({
	selector: 'hyr-submit-offer-letter-form',
	templateUrl: './submit-offer-letter-form.component.html',
	styleUrls: ['./submit-offer-letter-form.component.scss'],
})
export class SubmitOfferLetterFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() previewClicked = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	alertType = ALERT_TYPES.SUCCESS;
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() successMsg = '';
	@Input() action = 'create';
	editorContent = '';
	offerLetterVariables: OfferLetterVariables[] = [{ _id: '', name: '', description: '' }];
	// will be available on update
	@Input() offerLetterNameVal = '';
	@Input() offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
	};
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_offer_letter',
		placeholder: 'settings.offer_settings.name_offer_letter',
		validation: {
			required: true,
		},
		config: {},
	});
	constructor(private inputsGenerator: InputsGeneratorService, private offerLetterService: OfferLetterService) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.getVariables();
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));

		// fill data in update case
		if (this.offerLetterItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.offerLetterItemDetails.name);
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
		this.offerLetterItemDetails.name = this.formGroup.value.name;
		this.offerLetterItemDetails.content = this.editorContent;
		this.previewClicked.emit();
	}

	onSubmit(): void {
		this.formGroup.value.content = this.editorContent;
		this.formSubmitted.emit(this.formGroup.value);
	}
}
