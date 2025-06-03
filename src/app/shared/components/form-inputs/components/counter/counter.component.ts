import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
@Component({
	selector: 'hyr-counter',
	templateUrl: './counter.component.html',
	styleUrls: ['./counter.component.scss'],
})
export class CounterComponent implements OnInit, OnChanges {
	@Input() input: InputBase<number>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputIncremented = new EventEmitter<any>();
	@Output() inputDecremented = new EventEmitter<any>();
	@Input() fGroupName = '';
	@Input() size = 'md';
	counterValue = 0;

	constructor() {
		this.input = {
			value: 0,
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnInit(): void {
		this.counterValue = this.input?.value ? this.input?.value : 0;
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.input?.currentValue) {
			this.counterValue = this.input.value || 0;
		}
	}

	increment(): void {
		const max = this.input.config?.max;
		if (!max || this.counterValue < max) {
			this.counterValue++;
			this.inputIncremented.emit();
		}
	}

	decrement(): void {
		if (
			this.counterValue > 0 &&
			((this.input.config?.min && this.counterValue > this.input.config?.min) ||
				(this.input.config?.min === undefined && this.counterValue > 0))
		) {
			this.counterValue--;
			this.inputDecremented.emit();
		}
	}
}
