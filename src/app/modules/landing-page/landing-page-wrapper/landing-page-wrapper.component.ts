import { Component, ComponentFactoryResolver, OnInit } from '@angular/core';

import { EmbeddedComponents } from '../dynamic-content-viewer';
import { LandingService } from '../services/landing.service';
import { JobSeekerJobsService } from '../../job-seeker/jobs/job-seeker-jobs.service';
// import {LandingService} from "../services/landing.service";

@Component({
	selector: 'hyr-landing-page-wrapper',
	// templateUrl: './landing-page-wrapper.component.html',
	template: `
		<!--    <div *ngFor="let selectors of selectors">{{ selectors }}</div>-->
		<!--    <hr />-->

		<hyr-content-viewer [content]="content" *ngIf="content"></hyr-content-viewer>
	`,
	styleUrls: [
		'./landing-page-wrapper.component.scss',
		'./samsung-landing-page-styles.scss',
		'./general-landing-page-styles.scss',
	],
})
export class LandingPageWrapperComponent implements OnInit {
	jobPosts: any;
	content = '';
	selectors = [];
	constructor(
		private landingService: LandingService,
		embeddedComponents: EmbeddedComponents,
		componentFactoryResolver: ComponentFactoryResolver,
		private jobSeekerJobsService: JobSeekerJobsService,
	) {
		for (const component of embeddedComponents.components) {
			const factory = componentFactoryResolver.resolveComponentFactory(component);
			// @ts-ignore
			this.selectors.push(factory.selector);
		}
	}
	// xmlDoc: Document | null = null;
	// componentsList: LandingComponents[] = [
	// 	{ name: 'logo', ref: Logo },
	// 	{ name: 'user-card-menu', ref: UserCardMenu },
	// 	{ name: 'jobs-list', ref: JobsList },
	// 	{ name: 'carousel', ref: Carousel },
	// 	{ name: 'language-selector', ref: LanguageSelector },
	// ];
	//
	// methodsList = {
	// 	logout: () => {
	// 		this.currentUserService.removeUserData();
	// 		this.router.navigateByUrl('/auth');
	// 		window.location.reload();
	// 	},
	// 	switchLanguage: () => {
	// 		this.currentUserService.switchLanguage(
	// 			this.currentUserService.getCurrentLanguage() === LANGUAGE.EN ? LANGUAGE.AR : LANGUAGE.EN,
	// 		);
	// 	},
	// };
	// constructor(
	// 	public currentUserService: CurrentUserService,
	// 	private landingService: LandingService,
	// 	private router: Router,
	// 	public translate: TranslateService,
	// 	public jobsList: JobsList,
	// 	public userCardMenu: UserCardMenu,
	// 	public carousel: Carousel,
	// 	public logo: Logo,
	// 	public languageSelector: LanguageSelector,
	// ) {}

	getJobsList(limit: number): any {
		const params = [
			{ name: 'sort', value: 'publishing_date:-1' },
			{ name: 'limit', value: limit + '' },
		];
		this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
			this.jobPosts = data;

			this.getActiveLanding();
		});
	}

	ngOnInit(): void {
		this.getJobsList(3);
	}
	//
	getActiveLanding(): void {
		this.landingService.getActiveLanding().subscribe((data: string) => {
			this.content = data;
			// this.compileComponents(data);
		});
	}
	//
	// compileComponents(activeLanding = ''): void {
	// 	let containsComponents = false;
	// 	const parser = new DOMParser();
	// 	this.xmlDoc = parser.parseFromString(activeLanding, 'text/html');
	//
	// 	// compile javascript
	// 	const newScript = document.createElement('script');
	// 	const scriptContents = document.createTextNode(this.xmlDoc?.getElementsByTagName('script')[0].innerHTML);
	// 	if (scriptContents) {
	// 		newScript.appendChild(scriptContents);
	// 		document.body.appendChild(newScript);
	// 	}
	//
	// 	this.componentsList.forEach((component: LandingComponents) => {
	// 		// console.log(component)
	// 		const componentTag = this.xmlDoc?.getElementsByTagName(component.name);
	// 		if (componentTag?.length) {
	// 			containsComponents = true;
	// 			this.getComponentInputs({ componentName: component.name, componentRef: componentTag });
	// 		}
	// 	});
	//
	// 	// if no components in template then render template directly
	// 	if (!containsComponents) {
	// 		this.renderTemplate();
	// 	}
	// }
	//
	// // fetch component params
	// getComponentInputs(options: { componentName: string; componentRef: any }): void {
	// 	Object.entries(Object.values(options.componentRef)).forEach((_, index: number) => {
	// 		// get component inputs
	// 		const attributes = options.componentRef[index]?.attributes;
	// 		const inputs = {};
	// 		if (attributes && Object?.entries(attributes)) {
	// 			Object?.entries(attributes).forEach((item: any) => {
	// 				inputs[item[1].name] = item[1].value;
	// 			});
	// 		}
	// 		// console.log(options)
	// 		this.generateComponent({
	// 			componentName: options.componentName,
	// 			componentsInputs: inputs,
	// 			componentRef: options.componentRef[index],
	// 		});
	// 	});
	// }
	//
	// generateComponent(options: { componentName: any; componentsInputs: any; componentRef: any }): void {
	// 	if (options.componentRef && options.componentRef.outerHTML && this[camelCase(options.componentName)]) {
	// 		this[camelCase(options.componentName)]?.generateTemplate(options).then((template: string) => {
	// 			options.componentRef.outerHTML = template;
	// 			this.renderTemplate();
	// 		});
	// 	}
	// }
	//
	// renderTemplate(): void {
	// 	const landingWrapper = document.querySelector('#landing-wrapper');
	//
	// 	if (landingWrapper) {
	// 		landingWrapper.innerHTML = this.xmlDoc?.documentElement.outerHTML as string;
	// 		this.attachClickEvents();
	// 	}
	//
	// 	this.translatePage();
	// }
	//
	// translatePage(): void {
	// 	document.querySelectorAll('.translate').forEach((item: any) => {
	// 		item.classList.remove('translate');
	// 		if (item.innerText.trim()) {
	// 			item.innerHTML = this.translate.instant(item.innerText.trim().toLowerCase());
	// 		}
	// 	});
	// }
	//
	// attachClickEvents(): void {
	// 	Array.from(document.querySelectorAll('[data-click]')).forEach((link: any) => {
	// 		link.addEventListener('click', this.methodsList[link?.dataset?.click]);
	// 	});
	// }
}
