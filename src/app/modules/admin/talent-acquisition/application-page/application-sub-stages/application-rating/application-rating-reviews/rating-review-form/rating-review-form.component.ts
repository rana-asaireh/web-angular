import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-rating-review-form',
	templateUrl: './rating-review-form.component.html',
	styleUrls: ['./rating-review-form.component.scss'],
})
export class RatingReviewFormComponent implements OnInit {
	@Input() fields!: any;
	@Output() ratingSubmitted = new EventEmitter();

	formGroup = new FormGroup({});

	comment: InputBase<string> = new TextArea({
		key: 'comment',
		value: '',
		type: 'text',
		label: '',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.comment]);
		this.formGroup.addControl('rating', this.fb.control({}));
		this.rating.patchValue(1);
	}

	get rating(): FormControl {
		return this.formGroup.get('rating') as FormControl;
	}

	rateChanged(event: any): void {
		this.rating.patchValue(event);
	}

	onSubmit(): void {
		this.ratingSubmitted.emit(this.formGroup.value);
	}
}
