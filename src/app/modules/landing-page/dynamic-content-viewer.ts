import {
	Component,
	ComponentFactoryResolver,
	Injector,
	ElementRef,
	Output,
	Input,
	EventEmitter,
	ComponentFactory,
	ComponentRef,
	OnDestroy,
	DoCheck,
} from '@angular/core';
import { LogoComponent } from '@shared/components/logo/logo.component';
import { LanguageSelectorComponent } from '@shared/components/language-selector/language-selector.component';
import { TranslateService } from '@ngx-translate/core';
import { CarouselComponent } from './carousel/carousel.component';
import { JobPostSmallCardComponent } from './landing-page-wrapper/job-post-small-card/job-post-small-card.component';

export const embeddedComponents = [
	LogoComponent,
	LanguageSelectorComponent,
	CarouselComponent,
	JobPostSmallCardComponent,
];

export class EmbeddedComponents {
	components = embeddedComponents;
}

@Component({
	selector: 'hyr-content-viewer',
	template: '',
})
export class ContentViewerComponent implements OnDestroy, DoCheck {
	private hostElement: HTMLElement;
	private embeddedComponentFactories: Map<string, ComponentFactory<any>> = new Map();
	private embeddedComponents: ComponentRef<any>[] = [];

	@Output()
	docRendered = new EventEmitter();

	constructor(
		componentFactoryResolver: ComponentFactoryResolver,
		elementRef: ElementRef,
		embeddedComponentsList: EmbeddedComponents,
		private injector: Injector,
		public translate: TranslateService,
	) {
		this.hostElement = elementRef.nativeElement;
		embeddedComponentsList.components.forEach(component => {
			const factory = componentFactoryResolver.resolveComponentFactory(component);
			this.embeddedComponentFactories.set(factory.selector, factory);
		});
		console.log(this.embeddedComponentFactories);
	}

	@Input()
	set content(content: any) {
		this.ngOnDestroy();
		if (content) {
			this.build(content);
			this.docRendered.emit();
		}
	}

	private build(content: any): void {
		this.hostElement.innerHTML = content || '';

		if (!content) {
			return;
		}

		this.embeddedComponentFactories.forEach((factory, selector) => {
			const embeddedComponentElements = this.hostElement.querySelectorAll(selector);

			// @ts-ignore
			for (const element of embeddedComponentElements) {
				// convert NodeList into an array, since Angular dosen't like having a NodeList passed
				// for projectableNodes
				const projectableNodes = [Array.prototype.slice.call(element.childNodes)];

				const embeddedComponent = factory.create(this.injector, projectableNodes, element);

				// apply inputs into the dynamic component
				// only static ones work here since this is the only time they're set
				for (const attr of (element as any).attributes) {
					embeddedComponent.instance[attr.nodeName] = attr.nodeValue;
					console.log(attr.nodeValue);
					console.log(attr);
					console.log(embeddedComponent.instance);
					// embeddedComponent.instance.clickable = false;
				}
				// console.log(embeddedComponent)
				this.embeddedComponents.push(embeddedComponent);
			}
		});
	}

	ngDoCheck(): void {
		this.embeddedComponents.forEach(comp => comp.changeDetectorRef.detectChanges());
	}

	ngOnDestroy(): void {
		// destroy these components else there will be memory leaks
		this.embeddedComponents.forEach(comp => comp.destroy());
		this.embeddedComponents.length = 0;
	}
}
