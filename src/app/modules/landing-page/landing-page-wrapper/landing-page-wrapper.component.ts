import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LandingService } from '../services/landing.service';
import { TranslateService } from '@ngx-translate/core';
import { JobsList } from '../components/jobs-list';
import { Logo } from '../components/logo';
import { UserCardMenu } from '../components/user-card-menu';
import { camelCase } from '@shared/utilities/string';
import { LandingComponents } from '@shared/models/landing-components';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: [
		'./landing-page-wrapper.component.scss',
		'./samsung-landing-page-styles.scss',
		'./general-landing-page-styles.scss',
	],
})
export class LandingPageWrapperComponent implements OnInit {
	samsung = false;
	coolinc = false;
	xmlDoc: Document | null = null;
	constructor(
		public currentUserService: CurrentUserService,
		private landingService: LandingService,
		public translate: TranslateService,
		public jobsList: JobsList,
		public userCardMenu: UserCardMenu,
		public logo: Logo,
	) {}

	componentsList: LandingComponents[] = [
		{ name: 'logo', ref: Logo },
		{ name: 'user-card-menu', ref: UserCardMenu },
		{ name: 'jobs-list', ref: JobsList },
	];

	ngOnInit(): void {
		setTimeout(() => {
			this.getActiveLanding();
		}, 500);
	}

	getActiveLanding(): void {
		this.landingService.getActiveLanding().subscribe((data: string) => {
			this.compileComponents(data);
		});
	}

	compileComponents(activeLanding = ''): void {
		let containsComponents = false;
		const parser = new DOMParser();
		this.xmlDoc = parser.parseFromString(activeLanding, 'text/html');

		// compile javascript
		const newScript = document.createElement('script');
		const scriptContents = document.createTextNode(this.xmlDoc?.getElementsByTagName('script')[0].innerHTML);
		if (scriptContents) {
			newScript.appendChild(scriptContents);
			document.body.appendChild(newScript);
		}

		this.componentsList.forEach((component: LandingComponents) => {
			const componentTag = this.xmlDoc?.getElementsByTagName(component.name);
			if (componentTag?.length) {
				containsComponents = true;
				this.getComponentInputs({ componentName: component.name, componentRef: componentTag });
			}
		});

		// if no components in template then render template directly
		if (!containsComponents) {
			this.renderTemplate();
		}
	}

	// fetch component params
	getComponentInputs(options: { componentName: string; componentRef: any }): void {
		Object.entries(Object.values(options.componentRef)).forEach((_, index: number) => {
			// get component inputs
			const attributes = options.componentRef[index]?.attributes;
			const inputs = {};
			if (attributes && Object?.entries(attributes)) {
				Object?.entries(attributes).forEach((item: any) => {
					inputs[item[1].name] = item[1].value;
				});
			}

			this.generateComponent({
				componentName: options.componentName,
				componentsInputs: inputs,
				componentRef: options.componentRef[index],
			});
		});
	}

	generateComponent(options: { componentName: any; componentsInputs: any; componentRef: any }): void {
		if (options.componentRef && options.componentRef.outerHTML && this[camelCase(options.componentName)]) {
			this[camelCase(options.componentName)]?.generateTemplate(options).then((template: string) => {
				options.componentRef.outerHTML = template;
				this.renderTemplate();
			});
		}
	}

	renderTemplate(): void {
		const landingWrapper = document.querySelector('#landing-wrapper');

		if (landingWrapper) {
			landingWrapper.innerHTML = this.xmlDoc?.documentElement.outerHTML as string;
		}

		// console.log(document.querySelectorAll('.translate'))

		// document.getElementById('list-container')?.addEventListener('mouseover', () => {
		// 	this.isMenuActive = true;
		// 	document.getElementById('test').classList.remove('d-none');
		// 	document.getElementById('test').classList.add('d-flex');
		// 	// console.log(document.getElementById('test')?.style.display);
		// });
		// document.getElementById('list-container')?.addEventListener('mouseout', () => {
		// 	document.getElementById('test').classList.remove('d-flex');
		// 	document.getElementById('test').classList.add('d-none');
		// 	// console.log(document.getElementById('test'));
		// });

		this.translatePage();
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
