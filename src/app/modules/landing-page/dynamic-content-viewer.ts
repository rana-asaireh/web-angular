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
import { BurgerMenuComponent } from './components/burger-menu/burger-menu.component';
import { RegistrationFormsListComponent } from '../job-seeker/registration-form/components/registration-forms-list/registration-forms-list.component';
import { QuickSearchBoxComponent } from '@shared/components/quick-search-box/quick-search-box.component';
import { JobPostDropDownValuesCardComponent } from './job-post-dropdown-values-card/job-post-dropdown-values-card.component';
import { ButtonComponent } from '@shared/components/hyr-ui/components/button';
import { JobPostsSliderComponent } from './components/job-posts-slider/job-posts-slider.component';
import { JobPostApplicationStatsComponent } from '@modules/landing-page/components/job-post-application-stats/job-post-application-stats.component';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

@Component({
	selector: 'hyr-dynamic-content-viewer',
	template: '',
})
export class DynamicPageContentViewerComponent implements OnDestroy, DoCheck {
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
		BurgerMenuComponent,
		RegistrationFormsListComponent,
		QuickSearchBoxComponent,
		JobPostDropDownValuesCardComponent,
		JobPostsSliderComponent,
		ButtonComponent,
		JobPostApplicationStatsComponent,
	];

	constructor(
		componentFactoryResolver: ComponentFactoryResolver,
		elementRef: ElementRef,
		private injector: Injector,
		public translate: TranslateService,
		private safeHtmlPipe: SafeHtmlPipe,
	) {
		this.hostElement = elementRef.nativeElement;
		this.componentsList.forEach((component: any) => {
			const factory = componentFactoryResolver.resolveComponentFactory(component);
			this.embeddedComponentFactories.set(factory.selector, factory);
		});
	}

	@Input()
	set content(content: string) {
		this.ngOnDestroy();
		if (content) {
			this.buildComponents(content);
		}
	}

	private buildComponents(content: any): void {
		this.hostElement.innerHTML = this.safeHtmlPipe.transform(content, false) || '';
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
		this.compileCustomJavascript();
		this.addMaterialIconCDN();
		this.addCustomStyleOnlyForLandingPage();
	}

	compileCustomJavascript(): void {
		const newScript = document?.createElement('script');
		const scriptContents = document?.createTextNode(
			this.safeHtmlPipe.transform(this.hostElement?.getElementsByTagName('script')[0]?.innerHTML),
		);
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

	addMaterialIconCDN() {
		const linkTag = document?.createElement('link');
		linkTag.href = 'https://fonts.googleapis.com/icon?family=Material+Icons';
		linkTag.rel = 'stylesheet';
		linkTag.id = 'materialIconCdn';
		document.head.appendChild(linkTag);
	}

	ngDoCheck(): void {
		this.embeddedComponents.forEach(comp => comp.changeDetectorRef.detectChanges());
	}

	ngOnDestroy(): void {
		// destroy these components else there will be memory leaks
		this.embeddedComponents.forEach(comp => comp.destroy());
		this.embeddedComponents.length = 0;
		this.removeTagFromHead({ tagId: 'materialIconCdn' });
		this.removeTagFromHead({ tagId: 'customLandingPageCss' });
	}

	addCustomStyleOnlyForLandingPage() {
		const styleTag = document?.createElement('style');
		styleTag.id = 'customLandingPageCss';
		styleTag.innerText = 'body,\n' + '.text-black,\n' + '.text-body {\n' + '    color: var(--body-color);\n' + '}';
		document.head.appendChild(styleTag);
	}

	removeTagFromHead({ tagId }: { tagId: string }) {
		const tag = document.getElementById(tagId);
		if (tag) {
			document.head.removeChild(tag);
		}
	}
}
