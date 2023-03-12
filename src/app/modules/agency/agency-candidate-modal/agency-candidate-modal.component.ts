import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-agency-candidate-modal',
	templateUrl: './agency-candidate-modal.component.html',
	styleUrls: ['./agency-candidate-modal.component.scss'],
})
export class AgencyCandidateModalComponent implements OnInit {
	@Input() jobId!: string;
	constructor() {}

	ngOnInit(): void {}
}
