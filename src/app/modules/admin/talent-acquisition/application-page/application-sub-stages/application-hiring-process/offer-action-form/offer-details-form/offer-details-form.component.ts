import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-offer-details-form',
	templateUrl: './offer-details-form.component.html',
	styleUrls: ['./offer-details-form.component.scss'],
})
export class OfferDetailsFormComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	editorContent = '';
	offerLetters = new Dropdown({
		key: 'offerLetters',
		label: 'talent_acquisition.select_offer_letter',
		options: [],
	});
	function: InputBase<string> = new TextBox({
		key: 'function',
		label: 'talent_acquisition.function',
		config: {
			classes: 'mb-3',
		},
	});
	subFunction: InputBase<string> = new TextBox({
		key: 'subFunction',
		label: 'talent_acquisition.sub_function',
		config: {
			classes: 'mb-3',
		},
	});
	grade: InputBase<string> = new TextBox({
		key: 'grade',
		label: 'talent_acquisition.grade',
		config: {
			classes: 'mb-3',
		},
	});
	level: InputBase<string> = new TextBox({
		key: 'level',
		label: 'talent_acquisition.level',
		config: {
			classes: 'mb-3',
		},
	});

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.offerLetters,
			this.function,
			this.subFunction,
			this.grade,
			this.level,
		]);
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		this.formSubmitted.emit(this.formGroup.value);
	}
}
