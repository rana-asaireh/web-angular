import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-upload-cv-submit',
	templateUrl: './upload-cv-submit.component.html',
	styleUrls: ['./upload-cv-submit.component.scss'],
})
export class UploadCvSubmitComponent implements OnInit {
	constructor(private location: Location) {}

	ngOnInit(): void {}

	upload(): void {
		this.location.back();
	}

	cancel(): void {
		this.location.back();
	}
}
