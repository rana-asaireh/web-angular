import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
	providedIn: 'root',
})
export class LandingService {
	constructor(public translate: TranslateService, private http: HttpClient) {}

	getActiveLanding(): Observable<any> {
		// return this.http.put(apiPaths.landing.update, {
		// 	template:
		// 		'' +
		// 		'<div class="cool-inc">\n        ' +
		// 		' <div class="arabic" [ngClass]="{ arabic: currentUserService.getCurrentLanguage() === \'ar\' }">\n          <!--================ HEADER =================-->\n          <header class="home-header d-flex align-items-center align-items-center">\n           <div class="container">\n            <div class="row align-items-center text-center text-md-left">\n             <div class="col-md-6 d-flex">\n              <a href="#" class="logo">\n               <img src="assets/images/home-page/cool-inc/logo.svg" />\n              </a>\n             </div>\n             <div class="col-md-6">\n              <div class="d-flex justify-content-center justify-content-md-end align-items-center">\n               <a href="/auth" class="btn btn-primary-outline bt-login mr-2">\n\n                <span class="translate">home_page.login</span>        </a>\n               <a href="/auth/jobseeker/signup" class="btn btn-primary bt-register"><span class="translate">home_page.register</span> </a>\n               <hyr-language-selector class="mx-2"></hyr-language-selector>\n              </div>\n             </div>\n            </div>\n           </div>\n          </header>\n          <!--================ END HEADER =================-->\n\n          <!--================ JOBS =================-->\n         <section class="home-jobs">\n           <div class="container">\n           <user-card-menu></user-card-menu>\n            <h2 class="text-center font-weight-bold mb-4">\n        <span class="translate">home_page.job_openings</span>              </h2>\n            <div class="row flex-wrap w-100">\n                <jobs-list limit="1" type="list" class="col-6 bg-white primary-border primary-radius mx-2 p-4"/></jobs-list>\n                <hr>\n                <jobs-list limit="3" type="list" class="col-4 bg-white primary-border primary-radius mx-2 p-4"/></jobs-list>\n\n           </div>\n            </div>\n          </section>',
		// });
		return this.http.get(`${apiPaths.landing.getActiveLanding}`).pipe(
			map((result: any) => {
				return result.template;
			}),
		);
	}

	updateLandingPage(template: string): Observable<any> {
		return this.http.put(apiPaths.landing.update, {
			template,
		});
	}
}
