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
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';
import { Subject } from 'rxjs';

@Component({
	selector: 'ng-option',
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `<ng-content></ng-content>`,
})
export class NgOptionComponent implements OnChanges, AfterViewChecked, OnDestroy {
	@Input() value: any;
	@Input()
	get disabled() {
		return this._disabled;
	}
	set disabled(value: any) {
		this._disabled = this._isDisabled(value);
	}

	readonly stateChange$ = new Subject<{ value: any; disabled: boolean; label?: string }>();

	private _disabled = false;
	private _previousLabel: any;

	constructor(public elementRef: ElementRef<HTMLElement>, private safeHtmlPipe: SafeHtmlPipe) {}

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
				label: this.safeHtmlPipe.transform(this.elementRef.nativeElement.innerHTML),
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
