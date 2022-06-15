import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-survey-builder-wrapper',
	templateUrl: './survey-builder-wrapper.component.html',
	styleUrls: ['./survey-builder-wrapper.component.scss'],
})
export class SurveyBuilderWrapperComponent {
	constructor(public router: Router) {}
}
