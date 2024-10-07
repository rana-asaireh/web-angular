import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-secondary-stepper',
	templateUrl: './secondary-stepper.component.html',
	styleUrls: ['./secondary-stepper.component.scss'],
})
export class secondaryStepperComponent {
	@Input() steps?: { levelName: string; unitName?: string }[];
	@Input() title = '';
	@Input() highlightedStep = -1;
	@Input() clickableUpToIndex = -1;
	@Input() clickable = false;
	@Output() stepSelected = new EventEmitter();
	currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	LANGUAGE = LANGUAGE;
	constructor(private currentUserService: CurrentUserService) {}

	setActiveStep({ index }: { index: number }): void {
		this.highlightedStep = index;
		this.stepSelected.emit({ index });
	}
}
