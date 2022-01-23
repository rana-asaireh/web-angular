import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-evaluation-form-wrapper',
	templateUrl: './evaluation-form-wrapper.component.html',
	styleUrls: ['./evaluation-form-wrapper.component.scss'],
})
export class EvaluationFormWrapperComponent {
	constructor(public router: Router) {}
}
