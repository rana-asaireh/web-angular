import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '../../input-base';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

@Component({
	selector: 'hyr-wild-slider',
	templateUrl: './wild-slider.component.html',
	styleUrls: ['./wild-slider.component.scss'],
})
export class WildSliderComponent implements AfterViewInit {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() valueChanged = new EventEmitter();
	@ViewChild('slider') slider: ElementRef | undefined;
	@ViewChild('tooltip') tooltip: ElementRef | undefined;
	valueChangedEmitter: Subject<string> = new Subject<string>();
	document = document;
	subscription: Subscription | undefined;
	constructor(private safeHtmlPipe: SafeHtmlPipe) {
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
		this.changedValueForm();
	}

	changedValueForm(): void {
		this.subscription = this.form.get(this.input.key)?.valueChanges.subscribe(() => {
			this.initializeEvents(false);
			this.subscription?.unsubscribe();
		});
	}

	valueChange(event: any): void {
		if (this.valueChangedEmitter.observers.length === 0) {
			this.valueChangedEmitter.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(() => {
				this.valueChanged.emit({ event: this.form.controls[this.input.key], input: this.input });
			});
		}
		this.valueChangedEmitter.next(event);
	}

	initializeEvents(addListener = true): void {
		const range = this.slider?.nativeElement;
		const tooltip = this.tooltip?.nativeElement;
		const setValue = () => {
			const newValue = Number(((range?.value - range?.min) * 100) / (range.max - range.min));
			const newPosition = 16 - newValue * 0.32;
			tooltip.innerHTML = this.safeHtmlPipe.transform(`<span>${range.value}</span>`);
			document.dir === 'ltr'
				? (tooltip.style.left = `calc(${newValue}% + (${newPosition}px))`)
				: (tooltip.style.right = `calc(${newValue}% + (${newPosition}px))`);
			range.style.setProperty('--range-progress', `calc(${newValue}% + (${newPosition}px))`);
			if (document.dir === 'rtl') {
				range.style.setProperty('transform', `rotate(180deg)`);
			}
		};
		setValue();
		if (addListener) {
			range.addEventListener('input', setValue);
		}
	}
}
