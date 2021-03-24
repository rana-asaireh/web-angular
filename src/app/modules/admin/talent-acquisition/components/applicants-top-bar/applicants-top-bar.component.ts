import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Stage } from '@shared/models/stage';

@Component({
	selector: 'hyr-applicants-top-bar',
	templateUrl: './applicants-top-bar.component.html',
	styleUrls: ['./applicants-top-bar.component.scss'],
})
export class ApplicantsTopBarComponent implements OnInit {
	constructor(public modalService: NgbModal) {}

	@Input() stagesList: Stage[] = [];
	@Input() jobId = '';
	@Output() cvUploaded = new EventEmitter<any>();
	@ViewChild('uploadCvModal') uploadCvModal: any;
	@ViewChild('bulkFeedbackModal') bulkFeedbackModal: any;

	ngOnInit(): void {}

	showModal(modalRef: any, size: string = 'lg'): void {
		this.modalService.open(modalRef, { centered: true, size }).result.then(
			() => {},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
