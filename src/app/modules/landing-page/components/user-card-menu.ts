import { Injectable } from '@angular/core';
import { User } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants';

@Injectable()
export class UserCardMenu {
	constructor(private currentUserService: CurrentUserService) {}

	generateTemplate(): Promise<any> {
		let template = '';
		const userData = this.currentUserService.getUserData();
		let userRole: User | string = '';
		return new Promise(resolve => {
			if (!!userData) {
				userRole = (userData.user.roles && userData.user.roles.length && userData.user.roles[0].name) || '';
			}

			if (!!userData) {
				template += `
                <style>
                    .dropdown-card-menu-container .drop-btn {
                      background-color: var(--body);
                      border: none;
                      min-height: 48px;
                    }

                    .dropdown-card-menu-container {
                      position: relative;
                      display: inline-block;
                    }

                    .dropdown-card-menu-container .dropdown-content {
                      display: none;
                      position: absolute;
                      background-color: var(--body);
                      z-index: 1;
                      min-height: 50px;
                    }

                    .dropdown-card-menu-container .dropdown-content a {
                      color: black;
                      display: block;
                    }

                    .dropdown-card-menu-container:hover .dropdown-content {display: block;}

                </style>

                  <div class="dropdown-card-menu-container">
                  <button class="d-flex flex-column align-items-center justify-content-center drop-btn fs-16 p-2">
                   <span class="font-weight-bold gray-text fs-12 font-weight-bold">${userData.user?.first_name} ${
					userData.user?.last_name
				} </span>
                               <span class="user-role fs-10 text-black">${userRole}</span>
                </button>
                  <div class="dropdown-content border-top w-100 light-shadow" style="${
						this.currentUserService.getCurrentLanguage() === LANGUAGE.AR ? 'left: 0;' : 'right:0'
					}">
                   <a data-click="logout" class="cursor-pointer translate text-decoration-none fs-14" data-click="logout">others.sign_out</a>
                  </div>
                </div>
                            `;
			} else {
				template += `
                                <div class="d-flex">
                                 <a href="auth" class="btn btn-primary translate mx-1">login.login</a>
                <a href="/auth/jobseeker/signup" class="btn btn-primary-outline translate mx-1">
                                                login.sign_up
                                            </a>
                </div>
               `;
			}

			resolve(template);
		});
	}
}
