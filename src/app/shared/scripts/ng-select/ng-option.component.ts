import {
	AfterViewChecked,
	ChangeDetectionStrategy,
	Component,
	ElementRef,
	Input,
	OnChanges,
	OnDestroy,
	SimpleChanges,
} from '@angular/core';
import { Subject } from 'rxjs';

@Component({
	selector: 'ng-option',
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `<ng-content></ng-content>`,
})
export class NgOptionComponent implements OnChanges, AfterViewChecked, OnDestroy {
	@Input() value: any;
	@Input() searchKeywords = '';
	@Input()
	get disabled() {
		return this._disabled;
	}
	set disabled(value: any) {
		this._disabled = this._isDisabled(value);
	}

	readonly stateChange$ = new Subject<{ value: any; disabled: boolean; label?: string; searchKeywords?: string }>();

	private _disabled = false;
	private _previousLabel: any;

	constructor(public elementRef: ElementRef<HTMLElement>) {}

	get label(): string {
		return (this.elementRef.nativeElement.textContent || '').trim();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes.disabled) {
			this.stateChange$.next({
				value: this.value,
				disabled: this._disabled,
			});
		}
	}

	ngAfterViewChecked() {
		if (this.label !== this._previousLabel) {
			this._previousLabel = this.label;
			this.stateChange$.next({
				value: this.value,
				disabled: this._disabled,
				label: this.elementRef.nativeElement.innerHTML,
				searchKeywords: this.searchKeywords,
			});
		}
	}

	ngOnDestroy() {
		this.stateChange$.complete();
	}

	private _isDisabled(value: any) {
		return value != null && `${value}` !== 'false';
	}
}
