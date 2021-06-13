import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-job-seeker-layout',
	templateUrl: './job-seeker-layout.component.html',
	styleUrls: ['./job-seeker-layout.component.scss'],
})
export class JobSeekerLayoutComponent implements OnInit {
	constructor(public router: Router) {}

	ngOnInit(): void {}
}
