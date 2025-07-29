import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-profile-registration-form',
	templateUrl: './profile-registration-form.component.html',
})
export class ProfileRegistrationFormComponent {
	@Input() registrationForm: any;
	@Input() classes = '';
}
