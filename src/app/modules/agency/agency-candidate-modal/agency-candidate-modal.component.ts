import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-agency-candidate-modal',
	templateUrl: './agency-candidate-modal.component.html',
	styleUrls: ['./agency-candidate-modal.component.scss'],
})
export class AgencyCandidateModalComponent {
	@Input() jobId!: string;

	constructor() {}
}
