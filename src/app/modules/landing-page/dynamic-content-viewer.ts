import {
	Component,
	ComponentFactoryResolver,
	Injector,
	ElementRef,
	Input,
	ComponentFactory,
	ComponentRef,
	OnDestroy,
	DoCheck,
} from '@angular/core';
import { LogoComponent } from '@shared/components/logo/logo.component';
import { LanguageSelectorComponent } from '@shared/components/language-selector/language-selector.component';
import { TranslateService } from '@ngx-translate/core';
import { CarouselComponent } from './components/carousel/carousel.component';
import { JobPostSmallCardComponent } from './components/job-post-small-card/job-post-small-card.component';
import { camelCase } from '@shared/utilities/string';
import { LoginBarComponent } from './components/login-bar/login-bar.component';
import { ButtonComponent } from '@shared/components/form-inputs';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-dynamic-content-viewer',
	template: '',
})
export class ContentViewerComponent implements OnDestroy, DoCheck {
	private hostElement: HTMLElement;
	private embeddedComponentFactories: Map<string, ComponentFactory<any>> = new Map();
	private embeddedComponents: ComponentRef<any>[] = [];
	componentsList = [
		LogoComponent,
		LanguageSelectorComponent,
		CarouselComponent,
		JobPostSmallCardComponent,
		LoginBarComponent,
		ButtonComponent,
	];
	xmlDoc: Document | null = null;

	constructor(
		componentFactoryResolver: ComponentFactoryResolver,
		elementRef: ElementRef,
		private injector: Injector,
		public translate: TranslateService,
		public router: Router,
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
						// handle events
						// TODO: we need to handle parameters
						const nodeName: string = attr.nodeName;
						const nodeValue: string = attr.nodeValue;
						const eventNameMatches = nodeName.match(/\([\w]*\)/g);
						if (eventNameMatches?.length) {
							let nodeValueMatch: any = nodeValue.match(/([\w\W]+?)\([\w]*\)/g);
							nodeValueMatch = nodeValueMatch?.length ? nodeValueMatch[0] : nodeValueMatch;
							const callBackName = nodeValueMatch.substr(0, nodeValueMatch.indexOf('('));
							const callBack = this[callBackName];
							if (callBack && typeof callBack === 'function') {
								embeddedComponent.instance[
									eventNameMatches[0].replace('(', '').replace(')', '')
								].subscribe(() => {
									this.redirectToAllJobsPage.apply(this);
								});
							}
						} else {
							embeddedComponent.instance[camelCase(attr.nodeName)] = attr.nodeValue;
						}
					}
					this.embeddedComponents.push(embeddedComponent);
				});
			}
		});

		this.translatePage();
		this.compileCustomJavascript();
	}

	compileCustomJavascript(): void {
		const newScript = document.createElement('script');
		const scriptContents = document.createTextNode(this.hostElement?.getElementsByTagName('script')[0]?.innerHTML);
		if (scriptContents) {
			newScript.appendChild(scriptContents);
			document.body.appendChild(newScript);
		}
	}

	translatePage(): void {
		document.querySelectorAll('.translate').forEach((item: any) => {
			item.classList.remove('translate');
			if (item.innerText.trim()) {
				item.innerHTML = this.translate.instant(item.innerText.trim().toLowerCase());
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

	redirectToAllJobsPage(): void {
		this.router.navigate(['/jobs']);
	}
}
