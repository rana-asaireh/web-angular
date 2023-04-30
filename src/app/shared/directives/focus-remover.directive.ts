import { Directive, HostListener, ElementRef } from '@angular/core';

/**
 * This directive removes focus from the selectors after clicking on them
 */
@Directive({
	selector: '[hyrFocusRemover]',
})
export class FocusRemoverDirective {
	constructor(private elementReference: ElementRef) {}

	@HostListener('click') onClick() {
		this.elementReference.nativeElement.blur();
	}
}
