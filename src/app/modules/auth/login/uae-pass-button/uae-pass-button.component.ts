import { Component, Input } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-uae-pass-button',
	templateUrl: './uae-pass-button.component.html',
	styleUrls: ['./uae-pass-button.component.scss'],
})
export class UaePassButtonComponent {
	@Input() disabled = false;
	@Input() currentLanguage = LANGUAGE.EN;
}
