import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-application-team-feeds',
	templateUrl: './application-team-feeds.component.html',
	styleUrls: ['./application-team-feeds.component.scss'],
})
export class ApplicationTeamFeedsComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	feeds = [
		{ name: 'hala qadi', date: new Date(), note: 'the profile is fit for the job post' },
		{ name: 'hala qadi', date: new Date(), note: 'the profile is fit for the job post' },
		{ name: 'hala qadi', date: new Date(), note: 'the profile is fit for the job post' },
	];
	form: FormGroup = new FormGroup({});
	notesTextArea: TextArea = new TextArea({
		key: 'notesTextArea',
		label: '',
		validation: {
			required: true,
		},
		config: {
			rows: 2,
			classes: 'fs-14',
		},
	});

	ngOnInit(): void {
		this.form.addControl('notesTextArea', this.inputsGenerator.generateFormControl(this.notesTextArea));
	}

	onSubmit(): void {
		console.log(this.form.value);
	}
}
