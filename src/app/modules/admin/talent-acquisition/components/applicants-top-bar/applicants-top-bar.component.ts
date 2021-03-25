import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-applicants-top-bar',
	templateUrl: './applicants-top-bar.component.html',
	styleUrls: ['./applicants-top-bar.component.scss'],
})
export class ApplicantsTopBarComponent implements OnInit {
	constructor(public modalService: NgbModal) {}
	@Output() cvUploaded = new EventEmitter<any>();
	@ViewChild('uploadCvModal') uploadCvModal: any;

	ngOnInit(): void {}

	showUploadCvModal(): void {
		this.modalService.open(this.uploadCvModal, { centered: true, size: 'lg' }).result.then(
			() => {},
			() => {},
		);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
