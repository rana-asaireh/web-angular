import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LandingService } from '../services/landing.service';
import { TranslateService } from '@ngx-translate/core';
import { JobsList } from '../components/jobs-list';
import { UserCardMenu } from '../components/user-card-menu';
import { camelCase } from '@shared/utilities/string';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: [
		'./landing-page-wrapper.component.scss',
		'./samsung-landing-page-styles.scss',
		'./coolinc-landing-page-styles.scss',
		'./general-landing-page-styles.scss',
	],
})
export class LandingPageWrapperComponent implements OnInit, OnDestroy {
	samsung = false;
	coolinc = false;
	activeLanding = '';
	xmlDoc: Document | null = null;

	general = false;
	lastScrollTop = window.pageYOffset || document.documentElement.scrollTop;
	constructor(
		private router: Router,
		public currentUserService: CurrentUserService,
		private landingService: LandingService,
		public translate: TranslateService,
		public jobsList: JobsList,
		public userCardMenu: UserCardMenu,
	) {}
	ngOnInit(): void {
		document.addEventListener('scroll', this.scrollEventListener);
		setTimeout(() => {
			this.getActiveLanding();
		}, 500);
	}

	scrollEventListener(): void {
		const st = window.pageYOffset || document.documentElement.scrollTop;
		if (st > this.lastScrollTop) {
			document.querySelector('#header')?.classList.add('header-fixed');
		} else {
			document.querySelector('#header')?.classList.remove('header-fixed');
		}
		this.lastScrollTop = st <= 0 ? 0 : st;
	}

	ngOnDestroy(): void {
		document.removeEventListener('scroll', this.scrollEventListener);
	}

	// redirectToAllJobs(): void {
	// 	this.router.navigate(['/jobs']);
	// }

	getActiveLanding(): void {
		this.landingService.getActiveLanding().subscribe((data: string) => {
			this.activeLanding = data;

			const parser = new DOMParser();
			this.xmlDoc = parser.parseFromString(this.activeLanding, 'text/html');
			const jobsList = this.xmlDoc.getElementsByTagName('jobs-list');
			const userCardMenu = this.xmlDoc.getElementsByTagName('user-card-menu');

			// check job card availability
			if (jobsList.length) {
				this.getComponentInputs({ componentName: 'jobs-list', componentRef: jobsList });
			}
			// check user card availability
			if (userCardMenu.length) {
				// console.log(userCardMenu);
				this.getComponentInputs({ componentName: 'user-card-menu', componentRef: userCardMenu });
			}
		});

		// this.generateLinks();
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

			// console.log(inputs)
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

		document.getElementById('list-container')?.addEventListener('mouseover', () => {
			this.isMenuActive = true;
			document.getElementById('test').classList.remove('d-none');
			document.getElementById('test').classList.add('d-flex');
			// console.log(document.getElementById('test')?.style.display);
		});
		document.getElementById('list-container')?.addEventListener('mouseout', () => {
			document.getElementById('test').classList.remove('d-flex');
			document.getElementById('test').classList.add('d-none');
			// console.log(document.getElementById('test'));
		});

		document.querySelectorAll('.translate').forEach((item: HTMLElement) => {
			const text = item.innerText.trim();
			// console.log(item.innerText)
			item.classList.remove('translate');
			// console.log(this.translate.instant('home_page.job_openings'));
			if (text) {
				console.log(text);
				// console.log(item)
				item.innerHTML = this.translate.instant(text.toLowerCase());
			}
		});
	}

	//
	// generateLinks(): void {
	//     const deleteLinks = document.querySelectorAll('[data-link]');
	//
	//     Array.from(deleteLinks).forEach(link => {
	//
	//         link.addEventListener('click',  () => this.router.navigate([link?.dataset.link]));
	//     });
	// }
}
