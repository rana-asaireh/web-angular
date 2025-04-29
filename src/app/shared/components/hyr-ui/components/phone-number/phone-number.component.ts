import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-phone-number',
	templateUrl: './phone-number.component.html',
	styleUrls: ['./phone-number.component.scss'],
})
export class PhoneNumberComponent {
	@Input() value?: string;
}
