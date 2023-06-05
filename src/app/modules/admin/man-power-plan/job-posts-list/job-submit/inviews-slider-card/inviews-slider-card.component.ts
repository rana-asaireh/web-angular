import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-inviews-slider-card',
	templateUrl: './inviews-slider-card.component.html',
	styleUrls: ['./inviews-slider-card.component.scss'],
})
export class InviewsSliderCardComponent implements OnInit {
	@Input() title = '';
	@Input() content = '';
	@Input() input!: DynamicInput;
	@Input() formGroup!: FormGroup;
	@Output() valueChanged: EventEmitter<any> = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
