import { Component, Input } from '@angular/core';
import { RegistrationForm } from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-registration-form-name',
	templateUrl: './registration-form-name.component.html',
})
export class RegistrationFormNameComponent {
	@Input() registrationForm?: RegistrationForm;
}
