import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ExportableField } from '@shared/models/exportable-fields.model';
@Component({
	selector: 'hyr-exportable-field-card',
	templateUrl: './exportable-field-card.component.html',
	styleUrls: ['./exportable-field-card.component.scss'],
})
export class ExportableFieldCardComponent implements OnInit {
	@Input() field!: ExportableField;
	@Input() canReorder = false;
	@Input() isActive = false;
	@Input() showActiveLabel = false;
	@Input() whiteBackGround = true;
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

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form.addControl('selectCard', this.inputsGeneratorService.generateFormControl(this.selectCard));
	}

	onSelect(event: any): void {
		this.field.select = event.control.value;
	}
}
