import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobPosts } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LandingService } from '../services/landing.service';
import { User } from '@shared/models/user.model';
// import {USER_TYPES} from "@shared/constants";
import { TranslateService } from '@ngx-translate/core';
import { JobsList } from '../components/jobs-list';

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
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
	};
	samsung = false;
	coolinc = false;
	activeLanding = '';

	xmlDoc: Document | null = null;
	isMenuActive = false;
	constructor(
		private router: Router,
		public currentUserService: CurrentUserService,
		private landingService: LandingService,
		public translate: TranslateService,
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

	// getJobsList(limit: number = 10, template: any = ''): any {
	//     const params = [
	//         { name: 'sort', value: 'publishing_date:-1' },
	//         { name: 'limit', value: limit + '' },
	//     ];
	//     this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
	//         this.jobPosts = data;
	//         // this.generateJobListTemplate(data.docs, template)
	//     });
	// }

	// generateJobsCardComponent(options: any): Promise<any> {
	//
	//
	//     // console.log(options.componentsInputs.limit)
	//     // const params = [
	//     //     { name: 'sort', value: 'publishing_date:-1' },
	//     //     { name: 'limit', value: options.componentsInputs.limit + '' },
	//     // ];
	//     // let jobListTemplate = '';
	//     //
	//     // return new Promise(resolve => {
	//     //     this.jobSeekerJobsService.getJobsList(1, params).subscribe((data: any) => {
	//     //         this.jobPosts = data;
	//     //         // this.generateJobListTemplate(data.docs, template)
	//     //
	//     //         // console.log(data.docs)
	//     //         data.docs.forEach((jobPost: any) => {
	//     //             jobListTemplate += `
	//     //             <div class=" col-md-6 mb-md-0 mb-3">
	//     //           <div class="light-shadow  mb-3  p-3 d-md-flex bg-white">
	//     //             <div class="d-flex justify-content-center align-items-center border p-5 mr-2">
	//     //               <span class="material-icons text-primary fs-40">domain</span>
	//     //             </div>
	//     //             <div>
	//     //               <h4 class="text-truncate text-capitalize max-w-90 fs-19 mt-3 text-primary">
	//     //                 ${jobPost.basic_details.title}
	//     //               </h4>
	//     //               <div>
	//     //                 ${ jobPost.extra_details?.job_city?.job_post }, ${ jobPost.extra_details?.job_country?.job_post }
	//     //               </div>
	//     //               <div>${jobPost?.publishing_date }</div>
	//     //               <div class="fs-12">
	//     //                 <hyr-button
	//     //                   type="button"
	//     //                   classes="btn-link p-0"
	//     //                   label="login.sign_up"
	//     //                   data-link="/auth/jobseeker/signup"
	//     //                 ></hyr-button>
	//     //                 Signup
	//     //               </div>
	//     //             </div>
	//     //           </div>
	//     //         </div>
	//     //     `
	//     //         })
	//     //         // console.log(jobListTemplate)
	//     //
	//     //         resolve(jobListTemplate);
	//     //     });
	//     //
	//     // });
	// }

	getUserCardMenuComponent(options: any): Promise<any> {
		let user: User | null = null;
		// let userLogo = '';
		// let isMenuActive = false;

		console.log(options);
		// let userTypes = USER_TYPES;
		let template = '';

		const userData = this.currentUserService.getUserData();
		if (userData) {
			user = userData.user;
		}
		return new Promise(resolve => {
			this.currentUserService.userData$.subscribe(data => {
				if (data && data.user) {
					user = data.user;

					template += `

                <div class="d-flex align-items-center">

    <div class="d-flex flex-column mr-2 position-relative">
        <ul

        id="list-container"
            class="list-container list-unstyled"


        >
            <li class="w-100">
                <a class="menu">
                    <div
                        class="d-flex justify-content-end menu-title pt-0 pt-md-2 align-items-center mt-2 p-2"

                    >
                        <div class="mr-2 mt-2 font-weight-bold d-none d-md-block">
                            <div class="font-weight-bold gray-text fs-12">${user?.first_name} ${user?.last_name}</div>

                        </div>
<!--                        <div-->
<!--                            class="d-flex user-logo-container align-items-center justify-content-center primary-border rounded-circle"-->
<!--                        >-->
<!--                            <img-->
<!--                                (error)="userLogoLoadingError = true"-->
<!--                                [src]="userLogo"-->
<!--                                class="rounded-circle"-->
<!--                                alt="user"-->
<!--                                *ngIf="userLogo && !userLogoLoadingError"-->
<!--                            />-->
<!--                            <span-->
<!--                                *ngIf="!userLogo || userLogoLoadingError"-->
<!--                                class="rounded-circle gray-text fs-26"-->
<!--                                [ngClass]="DEFAULT_USER_LOGO_CLASS"-->
<!--                            ></span>-->
<!--                        </div>-->
                        <span class="material-icons fs-22 mx-2"> arrow_drop_down </span>
                    </div>
                    <ul
                    id="test"
                        class="position-absolute w-100 ${
							this.isMenuActive ? 'menu-dropdown light-shadow bg-white pt-2 pb-1 px-4' : 'd-none'
						}"

                    >


                        <li class="my-2 fs-13 font-weight-bold d-flex flex-row align-items-center" onclick="logout()">
                            <span class="material-icons fs-19"> power_settings_new </span>
                            <span class="fs-13 px-2">${this.translate.instant('others.sign_out')}</span>
                        </li>
                    </ul>
                </a>
            </li>
        </ul>
    </div>
</div>
            `;
				}
			});

			// link.addEventListener('onmouseout',  () => this.router.navigate([link?.dataset.link]));
			resolve(template);
		});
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
			// console.log(options.componentRef.outerHTML);

			if (options.componentName === 'job-card') {
				// console.log(options.componentsInputs);
				JobsList.prototype.generateJobsCardComponent(options).then((template: string) => {
					options.componentRef.outerHTML = template;
					this.renderTemplate();
				});
			}

			if (options.componentName === 'user-card') {
				console.log(options.componentName);
				this.getUserCardMenuComponent(options).then((template: any) => {
					console.log(template);
					options.componentRef.outerHTML = template;
					this.renderTemplate();
				});
			}
		}
	}

	renderTemplate(): void {
		// document?.querySelector('#landing-wrapper').innerHTML = this.xmlDoc?.documentElement.outerHTML;
		// document.getElementById('list-container')?.addEventListener('mouseover',  () => {
		//     this.isMenuActive = true;
		//     document.getElementById('test').classList.remove('d-none');
		//     document.getElementById('test').classList.add('d-flex');
		//     console.log(document.getElementById('test')?.style.display)
		// });
		// document.getElementById('list-container')?.addEventListener('mouseout',  () => {
		//     document.getElementById('test').classList.remove('d-flex');
		//     document.getElementById('test').classList.add('d-none');
		//     console.log(document.getElementById('test'))
		// });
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
