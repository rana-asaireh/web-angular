import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { StickyBareOptions } from '@shared/models/sticky-bare-options.model';

@Directive({
	selector: '[hyrStickySideBar]',
})
export class StickySideBareDirective {
	private hasView = false;
	sideBare: any | undefined;

	constructor(private templateRef: TemplateRef<any>, private viewContainer: ViewContainerRef) {}

	@Input() set hyrStickySideBar(stickyOptions: StickyBareOptions) {
		if (!this.hasView) {
			const sideBarWrapper = document.createElement('div');
			sideBarWrapper.classList.add('sidebar');
			const sideBarInnerWrapper = document.createElement('div');
			sideBarInnerWrapper.classList.add('sidebar__inner');
			sideBarWrapper.appendChild(sideBarInnerWrapper);
			const embeddedViewRef = this.viewContainer.createEmbeddedView(this.templateRef);
			embeddedViewRef.rootNodes.forEach(element => {
				sideBarInnerWrapper.append(element);
			});
			this.hasView = true;
			this.viewContainer.element.nativeElement.parentElement.appendChild(sideBarWrapper);
			this.sideBare = new (window as any).StickySidebar(sideBarWrapper, {
				containerSelector: stickyOptions?.containerSelector || false,
				innerWrapperSelector: stickyOptions?.innerWrapperSelector || false,
				topSpacing: stickyOptions?.topSpacing || 100,
				bottomSpacing: stickyOptions?.bottomSpacing || 0,
				minWidth: stickyOptions?.minWidth || 1025,
			});
		}
	}
}
