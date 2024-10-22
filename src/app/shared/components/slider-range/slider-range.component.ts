import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { isNotNullable } from '@shared/utilities/object';
import { distinctUntilChanged, Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { GET_NUMBER_REGEX } from '@shared/constants/regex';

@Component({
	selector: 'hyr-slider-range',
	templateUrl: './slider-range.component.html',
	styleUrls: ['./slider-range.component.scss'],
})
export class SliderRangeComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
	@Output() changed = new EventEmitter();
	@Input() step = 1;
	@Input() min: undefined | number = 0;
	@Input() max: undefined | number = 10000;
	@Input() fromValue: number | undefined;
	@Input() toValue: number | undefined;
	@Input() from: undefined | number = 0;
	@Input() to: undefined | number = 10000;
	@Input() withTextInputsRange = false;
	@Input() canShowSliderTextInputs = false;
	@Input() debounceTime = DEBOUNCE_TIME;
	@Input() numberOfAllowedDecimal: undefined | number = 0;
	@ViewChild('tooltipLeft') tooltipLeft!: ElementRef;
	@ViewChild('tooltipRight') tooltipRight!: ElementRef;
	@ViewChild('fromTextInput') fromTextInput!: ElementRef;
	@ViewChild('toTextInput') toTextInput!: ElementRef;
	@ViewChild('progress') progress!: ElementRef;
	leftBar = '';
	rightBar = '';
	range = 0;
	range$ = new Subject<{
		key: 'from' | 'to';
		event: number;
		tooltipType: 'Right' | 'Left';
	}>();
	ngOnInit(): void {
		this.from = this.fromValue ? this.fromValue : this.min;
		this.to = this.toValue ? this.toValue : this.max;
	}

	ngAfterViewInit(): void {
		if (isNotNullable(this.from) && this.from !== undefined && isNotNullable(this.to) && this.to !== undefined) {
			this.updateProgressBarAndToolTipPosition({ key: 'from', event: this.from, tooltipType: 'Left' });
			this.updateProgressBarAndToolTipPosition({ key: 'to', event: this.to, tooltipType: 'Right' });
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.withTextInputsRange?.currentValue) {
			this.range$.pipe(debounceTime(this.debounceTime), distinctUntilChanged()).subscribe(value => {
				if (
					this.min !== undefined &&
					this.max !== undefined &&
					isNotNullable(value.event) &&
					value.event >= this.min &&
					value.event <= this.max
				) {
					this[value.key] = value.event;
					this.sliderChanged({ key: value.key, tooltipType: value.tooltipType });
				} else {
					this[value.key] = this[value.key];
				}
			});
		}
		if (
			changes.fromValue &&
			this.fromValue !== null &&
			this.fromValue !== undefined &&
			this.min !== undefined &&
			this.min !== null
		) {
			if (this.fromValue < this.min) {
				this.from = this.min;
			} else {
				this.from = this.fromValue;
			}
			this.updateProgressBarAndToolTipPosition({ key: 'from', event: this.from, tooltipType: 'Left' });
		}
		if (changes.toValue && this.toValue !== null && this.toValue !== undefined && this.max) {
			if (this.toValue > this.max) {
				this.to = this.max;
			} else {
				this.to = this.toValue;
			}
			this.updateProgressBarAndToolTipPosition({ key: 'to', event: this.to, tooltipType: 'Right' });
		}
		if (changes.max) {
			this.from = this.min;
			this.to = this.max;
		}
		this.canShowSliderTextInputs = this.withTextInputsRange && this.min !== undefined && this.max !== undefined;
	}

	sliderChanged(eventUpdated: { key: 'from' | 'to'; tooltipType: 'Right' | 'Left' }): void {
		const changedSliderValue = this[eventUpdated.key];
		if (
			isNotNullable(this.fromValue) &&
			this.fromValue !== undefined &&
			this.toValue !== undefined &&
			changedSliderValue !== undefined &&
			isNotNullable(this.toValue) &&
			isNotNullable(this.to) &&
			isNotNullable(changedSliderValue)
		) {
			if (eventUpdated.key === 'from') {
				if (Number(changedSliderValue) < this.toValue) {
					this[eventUpdated.key] = Number(changedSliderValue);
				} else {
					this[eventUpdated.key] = this.toValue;
					this.updateProgressBarAndToolTipPosition({
						key: 'to',
						event: Number(changedSliderValue),
						tooltipType: 'Right',
					});
				}
			}
			if (eventUpdated.key === 'to') {
				if (Number(changedSliderValue) > this.fromValue) {
					this[eventUpdated.key] = Number(changedSliderValue);
				} else {
					this[eventUpdated.key] = this.fromValue;
					this.updateProgressBarAndToolTipPosition({
						key: 'from',
						event: Number(changedSliderValue),
						tooltipType: 'Left',
					});
				}
			}
			this.updateProgressBarAndToolTipPosition({
				key: eventUpdated.key,
				event: Number(this[eventUpdated.key]),
				tooltipType: eventUpdated.tooltipType,
			});
		}
		let toEqualsMax = false;
		if (this.to === this.max) {
			// if the value of to equals the max value set toEqualsMax flag to true
			toEqualsMax = true;
		}
		// send toEqualsMax flag with the event, in case someone needs it
		this.changed.emit({ from: this.from, to: this.to, toEqualsMax });
	}

	valueChanged(): void {
		const slider = document.querySelector('#years_of_experience .right') as any; // TODO: must be dynamic selector instead of (#years_of_experience)
		if (slider) {
			slider.style.right = '0.01%';
		}
	}

	updateProgressBarAndToolTipPosition(updatedEvent: {
		key: 'from' | 'to';
		event: number;
		tooltipType: 'Right' | 'Left';
	}): void {
		const tooltip = this?.[`tooltip${updatedEvent.tooltipType}`];
		if (isNotNullable(this?.[updatedEvent.key]) && tooltip) {
			const isLtr = document.dir === 'ltr';
			this[updatedEvent.key] = updatedEvent.event;
			const min = this.min ?? 0;
			const max = this.max ?? 100;
			const position = Number(((updatedEvent.event - min) * 100) / (max - min));
			const precisePosition = `${7 - position * 0.15}px `;
			if (updatedEvent.tooltipType === 'Left') {
				if (isLtr) {
					tooltip.nativeElement.style.left = 'calc(' + position + `% + ${precisePosition} )`;
					this.progress.nativeElement.style.left = 'calc(' + position + `% + ${precisePosition} )`;
				} else {
					tooltip.nativeElement.style.right = 'calc(' + position + `% + ${precisePosition} )`;
					tooltip.nativeElement.style.left = 'unset';
					this.progress.nativeElement.style.right = 'calc(' + position + `% + ${precisePosition} )`;
				}
				this.leftBar = 'calc(' + position + `% + ${precisePosition} )`;
			} else {
				if (isLtr) {
					tooltip.nativeElement.style.left = 'calc(' + position + `% + ${precisePosition} )`;
					tooltip.nativeElement.style.right = 'unset';
				} else {
					tooltip.nativeElement.style.right = 'calc(' + position + `% + ${precisePosition} )`;
				}
				this.rightBar = 'calc(' + position + `% + ${precisePosition} )`;
			}

			if (this.rightBar && this.leftBar) {
				this.progress.nativeElement.style.width = 'calc((' + this.rightBar + ' - ' + this.leftBar + ' ))';
			}
		}
	}

	onInputBlur({ $event, fieldValue }: { $event: HTMLInputElement; fieldValue?: number }): void {
		$event.value = `${fieldValue}`;
	}

	numberInputValidator($event: KeyboardEvent): void {
		const inputElement = $event.target as HTMLInputElement;
		const key = $event.key;

		// Allow basic navigation and editing keys: Backspace, Delete, Arrow keys, Tab
		const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
		if (allowedKeys.includes(key)) {
			return;
		}

		const currentValue = inputElement.value;
		const newValue = currentValue + key;

		// Create regex dynamically for the allowed pattern with specified decimal places
		const regex = new RegExp(GET_NUMBER_REGEX({ numberOfAllowedDecimal: this.numberOfAllowedDecimal }));
		if (!regex.test(newValue)) {
			$event.preventDefault();
		}

		// Prevent keypress if it exceeds min/max limits
		const numericValue = parseFloat(newValue);
		if (
			(this.min !== undefined && numericValue < this.min) ||
			(this.max !== undefined && numericValue > this.max)
		) {
			$event.preventDefault();
		}
	}

	ngOnDestroy() {
		this.range$.unsubscribe();
	}
}
