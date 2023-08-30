import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UaePassUser } from '@shared/models/user.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-uae-pass-modal',
	templateUrl: './uae-pass-modal.component.html',
	styleUrls: ['./uae-pass-modal.component.scss'],
})
export class UaePassModalComponent {
	@Input() user!: UaePassUser;
	companyName = '';

	constructor(
		public modal: NgbActiveModal,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.companyName = websiteSettings.company_name;
		});
	}

	goToLogin(): void {
		this.modal.close();
		this.router.navigate([`/auth/uae-pass`], {
			queryParams: {
				token: this.user.access_token,
			},
		});
	}

	goToSignup(): void {
		this.modal.close();
		this.router.navigate([`/auth/jobseeker/signup`], {
			queryParams: {
				token: this.user.access_token,
				first_name: this.user.firstnameAR || this.user.firstnameEN,
				last_name: this.user.lastnameAR || this.user.lastnameEN,
				email: this.user.email,
			},
		});
	}
}
