import { Injectable } from '@angular/core';
import { User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable()
export class UserCardMenu {
	isMenuActive = false;
	constructor(private currentUserService: CurrentUserService, private translate: TranslateService) {}

	generateTemplate(options: any): Promise<any> {
		console.log(options);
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
}
