import { Component, OnInit } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-registration-forms-list-container',
	templateUrl: './registration-forms-list-container.component.html',
	styleUrls: ['./registration-forms-list-container.component.scss'],
})
export class RegistrationFormsListContainerComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	ngOnInit(): void {
		const userData = this.currentUserService.getUserData();
		if (userData?.user?.registration_form._id) {
			this.router.navigate(['/job-seeker/complete-registration']);
		}
	}
}
