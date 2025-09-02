import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ExportableField } from '@shared/models/exportable-fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-exportable-field-card',
	templateUrl: './exportable-field-card.component.html',
	styleUrls: ['./exportable-field-card.component.scss'],
})
export class ExportableFieldCardComponent implements OnInit {
	@Input() field!: ExportableField;
	@Input() canReorder = false;
	@Input() type!: string;
	@Input() index = 0;
	@Input() withFieldsDisabled = false;
	@Output() moveUp = new EventEmitter();
	@Output() moveDown = new EventEmitter();
	@Output() moveFirst = new EventEmitter();
	@Output() moveLast = new EventEmitter();

	form: FormGroup = new FormGroup({});
	selectCard = new Checkbox({
		key: 'selectCard',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	jobFieldEnabled: DynamicInput = {
		key: 'job_field_enabled',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	lang!: string;
	JOP_APPLICATION = 'job-application';

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectCard', this.inputsGeneratorService.generateFormControl(this.selectCard));
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase() || LANGUAGE.EN;
		this.jobFieldEnabled.value = this.field.disabled;
	}

	onSelect(event: any): void {
		this.field.select = event.control.value;
	}

	onFieldDisabledToggled(event: any): void {
		this.field.disabled = event.control.value;
	}
}
