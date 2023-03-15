import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-agency-candidate-modal',
	templateUrl: './agency-candidate-modal.component.html',
	styleUrls: ['./agency-candidate-modal.component.scss'],
})
export class AgencyCandidateModalComponent {
	@Input() jobId!: string;
	@Output() closeModal = new EventEmitter();

	constructor(public modal: NgbActiveModal) {}
}
