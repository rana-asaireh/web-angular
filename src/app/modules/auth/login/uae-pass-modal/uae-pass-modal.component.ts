import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UaePassUser } from '@shared/models/user.model';

@Component({
	selector: 'hyr-uae-pass-modal',
	templateUrl: './uae-pass-modal.component.html',
	styleUrls: ['./uae-pass-modal.component.scss'],
})
export class UaePassModalComponent {
	@Input() user!: UaePassUser;
	@Input() companyName!: string;

	constructor(public modal: NgbActiveModal, private router: Router) {}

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
