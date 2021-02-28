import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit {
	@Input() jobPost: any; //
	@Input() form: FormGroup = new FormGroup({});
	@Output() editJobPostItem: EventEmitter<any> = new EventEmitter(); //
	selectCheckbox: any = {};

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.selectCheckbox = new Checkbox({
			//
			key: 'select',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
				classes: 'text-headings fs-14',
				isCard: false,
			},
		});
		this.form.addControl('select', this.inputsGenerator.generateFormControl(this.selectCheckbox));
	}
}
