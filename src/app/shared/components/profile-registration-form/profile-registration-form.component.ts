import { Component, Input } from '@angular/core';
import { RegistrationForm } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-profile-registration-form',
	templateUrl: './profile-registration-form.component.html',
})
export class ProfileRegistrationFormComponent {
	@Input() registrationForm?: RegistrationForm;
	@Input() classes = '';
}
