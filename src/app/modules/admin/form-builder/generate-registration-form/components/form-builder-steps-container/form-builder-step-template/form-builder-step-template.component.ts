import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DRAG_DROP_EFFECTS } from '@shared/constants';

@Component({
	selector: 'hyr-form-builder-step-template',
	templateUrl: './form-builder-step-template.component.html',
	styleUrls: ['./form-builder-step-template.component.scss'],
})
export class FormBuilderStepTemplateComponent implements OnInit {
	// TODO:: give a type
	@Input() templateSections: any;
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	dragDropEffects = DRAG_DROP_EFFECTS;
	constructor() {}

	ngOnInit(): void {}
	move(): void {
		console.log('mpoooooooooooooooooooooooooove');
	}
}
