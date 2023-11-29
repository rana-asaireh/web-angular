import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-arrow-stepper',
	templateUrl: './arrow-stepper.component.html',
	styleUrls: ['./arrow-stepper.component.scss'],
})
export class ArrowStepperComponent implements OnInit {
	@Input() size = 'lg';
	@Input() activatePrevious = false;
	@Input() activeStepIndex = -1;
	@Input() steps: any;
	@Input() highlightedStep = -1;
	@Input() clickable = false;
	@Input() background = 'bg-white';
	@Input() externalPadding = 0;

	@Output() stepSelected = new EventEmitter();
	LANGUAGE = this.currentUserService.getCurrentLanguage().toUpperCase();

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {}

	setActiveStep(step: any, index: number): void {
		this.highlightedStep = index;
		step.index = index;
		this.stepSelected.emit(step);
	}
}
