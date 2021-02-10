import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-job-post-submit',
	templateUrl: './job-post-submit.component.html',
	styleUrls: ['./job-post-submit.component.scss'],
})
export class JobPostSubmitComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}

	closeModal(): void {}
}
