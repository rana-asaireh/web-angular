import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-upload-cv-submit',
	templateUrl: './upload-cv-submit.component.html',
	styleUrls: ['./upload-cv-submit.component.scss'],
})
export class UploadCvSubmitComponent implements OnInit {
	form: FormGroup = new FormGroup({});

	constructor(private location: Location) {}

	ngOnInit(): void {}

	upload(): void {
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.form.valid) {
			this.location.back();
		}
	}

	cancel(): void {
		this.location.back();
	}
}
