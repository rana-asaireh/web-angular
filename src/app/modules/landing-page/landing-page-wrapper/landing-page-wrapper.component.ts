import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LandingService } from '../services/landing.service';
import { TranslateService } from '@ngx-translate/core';
import { JobsList } from '../components/jobs-list';
import { UserCardMenu } from '../components/user-card-menu';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: [
		'./landing-page-wrapper.component.scss',
		'./samsung-landing-page-styles.scss',
		'./coolinc-landing-page-styles.scss',
	],
})
export class LandingPageWrapperComponent implements OnInit {
	samsung = false;
	coolinc = false;
	activeLanding = '';
	xmlDoc: Document | null = null;

	constructor(
		private router: Router,
		public currentUserService: CurrentUserService,
		private landingService: LandingService,
		public translate: TranslateService,
		private jobList: JobsList,
		private userCardMenu: UserCardMenu,
	) {}

	ngOnInit(): void {
		// TODO: until we implement home page in db
		// this.samsung = location.hostname.includes('samsung');
		// // for testing, cool inc is the default
		// this.coolinc =
		// 	location.hostname.includes('coolinc') ||
		// 	location.hostname.includes('staging') ||
		// 	location.hostname.includes('localhost');

		setTimeout(() => {
			// this.getJobsList(4);
			this.getActiveLanding();
		}, 500);
	}

	redirectToAllJobs(): void {
		this.router.navigate(['/jobs']);
	}

	getActiveLanding(): void {
		this.activeLanding = this.landingService.getActiveLanding();
		const parser = new DOMParser();
		this.xmlDoc = parser.parseFromString(this.activeLanding, 'text/html');
		const jobCard = this.xmlDoc.getElementsByTagName('job-card');
		const userCard = this.xmlDoc.getElementsByTagName('user-card');

		// check job card availability
		if (jobCard.length) {
			this.getComponentInputs({ componentName: 'job-card', componentRef: jobCard });
		}
		// check user card availability
		if (userCard.length) {
			console.log(userCard);
			this.getComponentInputs({ componentName: 'user-card', componentRef: userCard });
		}

		// this.generateLinks();
		// this.attachClickEvents();
	}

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
		if (options.componentRef && options.componentRef.outerHTML) {
			if (options.componentName === 'job-card') {
				this.jobList.generateTemplate(options).then((template: string) => {
					options.componentRef.outerHTML = template;
					this.renderTemplate();
				});
			}

			if (options.componentName === 'user-card') {
				this.userCardMenu.generateTemplate(options).then((template: any) => {
					options.componentRef.outerHTML = template;
					this.renderTemplate();
				});
			}
		}
	}

	renderTemplate(): void {
		document?.querySelector('#landing-wrapper').innerHTML = this.xmlDoc?.documentElement.outerHTML;
		document.getElementById('list-container')?.addEventListener('mouseover', () => {
			this.isMenuActive = true;
			document.getElementById('test').classList.remove('d-none');
			document.getElementById('test').classList.add('d-flex');
			console.log(document.getElementById('test')?.style.display);
		});
		document.getElementById('list-container')?.addEventListener('mouseout', () => {
			document.getElementById('test').classList.remove('d-flex');
			document.getElementById('test').classList.add('d-none');
			console.log(document.getElementById('test'));
		});
	}

	//
	// generateLinks(): void {
	//     let deleteLinks = document.querySelectorAll('[data-link]');
	//
	//     Array.from(deleteLinks).forEach(link => {
	//
	//         link.addEventListener('click',  () => this.router.navigate([link?.dataset.link]));
	//     });
	// }
	//
	// attachClickEvents(): void {
	//
	//     let deleteLinks = document.querySelectorAll('[data-click]');
	//
	//     Array.from(deleteLinks).forEach(link => {
	//
	//         console.log(link)
	//         console.log(link?.dataset);
	//         console.log(link?.dataset.click);
	//         link.addEventListener('click',  this.methodsList[link?.dataset.click]);
	//
	//
	//     });
	// }
}
