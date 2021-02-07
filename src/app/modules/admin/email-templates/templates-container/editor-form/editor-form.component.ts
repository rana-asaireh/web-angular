import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-email-templates-editor-form',
	templateUrl: './editor-form.component.html',
	styleUrls: ['./editor-form.component.scss'],
})
export class EditorFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	alertType = ALERT_TYPES.SUCCESS;
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() successMsg = '';
	editorContent = '';
	@Output() formSubmitted = new EventEmitter<any>();
	notifyCandidates = new Checkbox({
		key: 'notifyCandidates',
		label: 'settings.email_templates.notify_candidates',
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	});

	subject: InputBase<string> = new TextBox({
		key: 'subject',
		label: 'settings.email_templates.subject',
		placeholder: 'settings.email_templates.subject',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		// this.getVariables();
		this.formGroup.addControl('subject', this.inputsGenerator.generateFormControl(this.subject));
		this.formGroup.addControl('notifyCandidates', this.inputsGenerator.generateFormControl(this.notifyCandidates));
	}

	preview(): void {}

	onSubmit(): void {
		this.formSubmitted.emit(this.formGroup.value);
	}
}
