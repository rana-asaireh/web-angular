import {
	Component,
	ComponentFactoryResolver,
	ElementRef,
	Input,
	ComponentFactory,
	ComponentRef,
	OnDestroy,
	DoCheck,
	Injector,
} from '@angular/core';
import { LogoComponent } from '@shared/components/logo/logo.component';
import { LanguageSelectorComponent } from '@shared/components/language-selector/language-selector.component';
import { TranslateService } from '@ngx-translate/core';
import { QuickSearchBoxComponent } from '@shared/components/quick-search-box/quick-search-box.component';
import { ButtonComponent } from '@shared/components/hyr-ui/components/button';
import { DynamicPageService } from 'src/app/modules/public-pages/services/dynamic-page.service';
import { camelCase } from '@shared/utilities/string';

@Component({
	selector: 'hyr-dynamic-content-viewer',
	template: '',
})
export class DynamicContentViewerComponent implements OnDestroy, DoCheck {
	private hostElement: HTMLElement;
	private embeddedComponentFactories: Map<string, ComponentFactory<any>> = new Map();
	private embeddedComponents: ComponentRef<any>[] = [];
	componentsList = [
		LogoComponent,
		LanguageSelectorComponent,
		ButtonComponent,
		QuickSearchBoxComponent,
		ButtonComponent,
	];

	constructor(
		componentFactoryResolver: ComponentFactoryResolver,
		elementRef: ElementRef,
		private injector: Injector,
		public translate: TranslateService,
		private dynamicPageService: DynamicPageService,
	) {
		this.hostElement = elementRef.nativeElement;
		this.componentsList.forEach((component: any) => {
			const factory = componentFactoryResolver.resolveComponentFactory(component);
			this.embeddedComponentFactories.set(factory.selector, factory);
		});
	}

	@Input()
	set content(content: any) {
		this.ngOnDestroy();
		if (content) {
			this.buildComponents(content);
		}
	}

	private buildComponents(content: any): void {
		this.hostElement.innerHTML = content || '';
		if (!content) {
			return;
		}
		this.embeddedComponentFactories.forEach((factory: ComponentFactory<any>, selector: string) => {
			const embeddedComponentElements = this.hostElement.querySelectorAll(selector);
			if (embeddedComponentElements) {
				Object.values(embeddedComponentElements).forEach((element: Element) => {
					// convert NodeList into an array
					const projectableNodes = [Array.prototype.slice.call(element.childNodes)];
					const embeddedComponent = factory.create(this.injector, projectableNodes, element);
					// apply inputs into the dynamic component
					for (const attr of (element as any).attributes) {
						embeddedComponent.instance[camelCase(attr.nodeName)] = attr.nodeValue;
					}
					this.embeddedComponents.push(embeddedComponent);
				});
			}
		});

		setTimeout(() => {
			this.translatePage();
		});
		this.dynamicPageService.compileCustomJavascript(this.hostElement?.getElementsByTagName('script')[0]?.innerHTML);
		this.dynamicPageService.addMaterialIconCDN();
	}

	ngDoCheck(): void {
		this.dynamicPageService.detectChangesForComponents(this.embeddedComponents);
	}

	ngOnDestroy(): void {
		// destroy these components else there will be memory leaks
		this.dynamicPageService.destroyComponentAndRemoveTags(this.embeddedComponents);
	}

	translatePage(): void {
		document.querySelectorAll('.translate').forEach((item: any) => {
			item.classList.remove('translate');
			if (item.innerText.trim()) {
				item.innerHTML = this.translate.instant(item.innerText.trim().toLowerCase());
			}
		});
	}
}
