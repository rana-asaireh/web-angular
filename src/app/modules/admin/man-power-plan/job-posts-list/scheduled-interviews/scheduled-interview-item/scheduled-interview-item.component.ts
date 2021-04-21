import { Component, Input, OnInit } from '@angular/core';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-scheduled-interview-item',
	templateUrl: './scheduled-interview-item.component.html',
	styleUrls: ['./scheduled-interview-item.component.scss'],
})
export class ScheduledInterviewItemComponent implements OnInit {
	@Input() interview!: InterviewGETModel;
	constructor() {}

	ngOnInit(): void {}
}
