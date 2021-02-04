import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { Radio } from 'src/app/shared/components/form-inputs/components/radio/radio';
import { TextArea } from 'src/app/shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criteria: any;
	@Output() criteriaFormCreated = new EventEmitter();

	form: FormGroup = new FormGroup({});

	radio1: InputBase<string> = new Radio({
		key: 'radio1',
		label: '',
		validation: {},
		config: {
			classes: 'big-square-radio mr-2 ml-1',
		},
	});

	radio2: InputBase<string> = new Radio({
		key: 'radio2',
		label: '',
		validation: {},
		config: {
			classes: 'big-square-radio',
		},
	});

	radio3: InputBase<string> = new Radio({
		key: 'radio3',
		label: '',
		validation: {},
		config: {
			classes: 'big-square-radio',
		},
	});

	radio4: InputBase<string> = new Radio({
		key: 'radio4',
		label: '',
		validation: {},
		config: {
			classes: 'big-square-radio',
		},
	});

	radio5: InputBase<string> = new Radio({
		key: 'radio5',
		label: '',
		validation: {},
		config: {
			classes: 'big-square-radio',
		},
	});

	comments: InputBase<string> = new TextArea({
		key: 'comments',
		label: '',
		config: {
			rows: 7,
		},
	});

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([this.radio1, this.comments]);

		this.criteriaFormCreated.emit({ form: this.form, name: this.criteria.display_name });
	}
}
