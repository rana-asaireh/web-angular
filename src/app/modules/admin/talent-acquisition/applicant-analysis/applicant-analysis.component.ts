import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-applicant-analysis',
	templateUrl: './applicant-analysis.component.html',
	styleUrls: ['./applicant-analysis.component.scss'],
})
export class ApplicantAnalysisComponent implements OnInit {
	constructor(private location: Location) {}

	ngOnInit(): void {}

	goBack(): void {
		this.location.back();
	}
}
