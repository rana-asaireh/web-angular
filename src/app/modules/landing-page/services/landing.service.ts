import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
	providedIn: 'root',
})
export class LandingService {
	constructor(public translate: TranslateService) {}

	getActiveLanding(): string {
		const activeTemplate = `
                 <div class="cool-inc">
         <div class="arabic" [ngClass]="{ arabic: currentUserService.getCurrentLanguage() === 'ar' }">
          <!--================ HEADER =================-->
          <header class="home-header d-flex align-items-center align-items-center">
           <div class="container">
            <div class="row align-items-center text-center text-md-left">
             <div class="col-md-6 d-flex">
              <a href="#" class="logo">
               <img src="assets/images/home-page/cool-inc/logo.svg" />
              </a>
             </div>
             <div class="col-md-6">
              <div class="d-flex justify-content-center justify-content-md-end align-items-center">
               <a data-link="/auth" class="btn btn-primary-outline bt-login mr-2">

                ${this.translate.instant('home_page.login')}
               </a>
               <a data-link="/auth/jobseeker/signup" class="btn btn-primary bt-register">

                ${this.translate.instant('home_page.register')}
               </a>
               <hyr-language-selector class="mx-2"></hyr-language-selector>
              </div>
             </div>
            </div>
           </div>
          </header>
          <!--================ END HEADER =================-->

          <!--================ JOBS =================-->
         <section class="home-jobs">
           <div class="container">
           <user-card></user-card>
            <h2 class="text-center text-uppercase font-weight-bold mb-4">
             ${this.translate.instant('home_page.job_openings')}
            </h2>
            <div class="row flex-wrap w-100">
                <job-card limit="1" type="list" class="col-6 bg-white primary-border primary-radius mx-2 p-4"/></job-card>
                <hr>
                <job-card limit="3" type="list" class="col-4 bg-white primary-border primary-radius mx-2 p-4"/></job-card>

           </div>
            </div>
          </section>
          <!--================ JOBS =================-->

                `;
		return activeTemplate as any;
	}
}
