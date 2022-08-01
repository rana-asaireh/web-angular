import { Component, Input } from '@angular/core';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-interview-action-details',
	templateUrl: './interview-action-details.component.html',
	styleUrls: ['./interview-action-details.component.scss'],
})
export class InterviewActionDetailsComponent {
	@Input() interview!: InterviewGETModel;
}
