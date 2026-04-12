import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-interview-counter',
	templateUrl: './interview-list-summary.component.html',
})
export class InterviewCounterComponent {
	@Input() count = 0;
	@Input() title = '';
	@Input() currentLanguage = '';
}
