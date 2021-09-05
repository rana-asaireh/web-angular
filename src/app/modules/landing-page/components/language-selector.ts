import { Injectable } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants';

@Injectable()
export class LanguageSelector {
	constructor(private currentUserService: CurrentUserService) {}

	generateTemplate(): Promise<any> {
		let template = '';

		return new Promise(resolve => {
			template += `
                <style>
                    .dropdown-card-menu-container .drop-btn {
                      background-color: var(--body);
                      border: none;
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
                    }

                    .dropdown-card-menu-container .dropdown-content a {
                      color: black;
                      display: block;
                    }

                    .dropdown-card-menu-container:hover .dropdown-content {display: block;}
                </style>
                <div class="dropdown-card-menu-container">
                  <button class="drop-btn fs-16 p-2">
                   <span class="font-weight-bold gray-text fs-12 font-weight-bold translate">${
						'others.' + this.currentUserService.getCurrentLanguage()
					}</span>
                </button>
                  <div class="dropdown-content border-top w-100 light-shadow" style="${
						this.currentUserService.getCurrentLanguage() === LANGUAGE.AR ? 'left: 0;' : 'right:0'
					}">
                     <a class="cursor-pointer translate text-decoration-none fs-14" data-click="switchLanguage"> ${
							this.currentUserService.getCurrentLanguage() === LANGUAGE.EN ? 'others.ar' : 'others.en'
						}</a>
                  </div>
                </div>
            `;
			resolve(template);
		});
	}
}
