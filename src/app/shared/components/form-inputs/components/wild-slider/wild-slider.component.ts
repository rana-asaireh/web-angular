import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { DEBOUNCE_TIME } from '@shared/constants/general';

@Component({
	selector: 'hyr-wild-slider',
	templateUrl: './wild-slider.component.html',
	styleUrls: ['./wild-slider.component.scss'],
})
export class WildSliderComponent implements OnInit, AfterViewInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() valueChanged = new EventEmitter();
	@ViewChild('slider') slider: ElementRef | undefined;
	@ViewChild('tooltip') tooltip: ElementRef | undefined;
	valueChangedEmitter: Subject<string> = new Subject<string>();
	document = document;
	constructor() {
		this.input = {
			value: '',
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
	ngAfterViewInit(): void {
		this.initializeEvents();
	}

	ngOnInit(): void {}

	valueChange(event: any): void {
		if (this.valueChangedEmitter.observers.length === 0) {
			this.valueChangedEmitter.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(value => {
				this.valueChanged.emit({ value, input: this.input });
			});
		}
		this.valueChangedEmitter.next(event);
	}

	initializeEvents(): void {
		const range = this.slider?.nativeElement;
		const tooltip = this.tooltip?.nativeElement;
		const setValue = () => {
			const newValue = Number(((range?.value - range?.min) * 100) / (range.max - range.min));
			const newPosition = 16 - newValue * 0.32;
			tooltip.innerHTML = `<span>${range.value}</span>`;
			tooltip.style.left = `calc(${newValue}% + (${newPosition}px))`;
			range.style.setProperty('--range-progress', `calc(${newValue}% + (${newPosition}px))`);
		};
		setValue();
		range.addEventListener('input', setValue);
	}
}
