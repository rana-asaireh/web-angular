import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-standard-evaluation-form-category',
	templateUrl: './standard-evaluation-form-category.component.html',
	styleUrls: ['./standard-evaluation-form-category.component.scss'],
})
export class StandardEvaluationFormCategoryComponent implements OnInit {
	@Input() public category: any;
	@Input() form: FormGroup = new FormGroup({});

	comments!: InputBase<string>;

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.comments = new TextArea({
			key: this.category.name + 'Comments',
			label: '',
			config: {
				rows: 7,
			},
		});
		this.form.addControl(
			this.category.name + 'Comments',
			this.inputsGeneratorService.generateFormControl(this.comments),
		);
	}
}
