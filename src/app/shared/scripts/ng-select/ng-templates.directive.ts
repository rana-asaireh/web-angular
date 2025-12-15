import { Directive, ElementRef, Input, OnChanges, TemplateRef } from '@angular/core';
import { escapeHTML } from './value-utils';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';
/* eslint @angular-eslint/directive-selector: 0 */
@Directive({ selector: '[ngItemLabel]' })
export class NgItemLabelDirective implements OnChanges {
	@Input() ngItemLabel: any;
	@Input() escape = true;

	constructor(private element: ElementRef<HTMLElement>, private safeHtmlPipe: SafeHtmlPipe) {}

	ngOnChanges() {
		const rawValue = this.escape ? escapeHTML(this.ngItemLabel) : this.ngItemLabel;
		const sanitized = this.safeHtmlPipe.transform(rawValue, false);
		this.element.nativeElement.innerHTML = sanitized;
	}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-option-tmp]' })
export class NgOptionTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-optgroup-tmp]' })
export class NgOptgroupTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line@angular-eslint/directive-selector
@Directive({ selector: '[ng-label-tmp]' })
export class NgLabelTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-multi-label-tmp]' })
export class NgMultiLabelTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-header-tmp]' })
export class NgHeaderTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-footer-tmp]' })
export class NgFooterTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-notfound-tmp]' })
export class NgNotFoundTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-typetosearch-tmp]' })
export class NgTypeToSearchTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-loadingtext-tmp]' })
export class NgLoadingTextTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-tag-tmp]' })
export class NgTagTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}

// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[ng-loadingspinner-tmp]' })
export class NgLoadingSpinnerTemplateDirective {
	constructor(public template: TemplateRef<any>) {}
}
