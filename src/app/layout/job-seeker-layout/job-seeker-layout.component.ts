import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { getCurrentUrl } from '@shared/utilities/url';
@Component({
	selector: 'hyr-job-seeker-layout',
	templateUrl: './job-seeker-layout.component.html',
	styleUrls: ['./job-seeker-layout.component.scss'],
})
export class JobSeekerLayoutComponent implements OnInit {
	currentUrl!: string;
	isProfileCompleted = false;
	constructor(public router: Router) {}
	ngOnInit(): void {
		this.currentUrl = getCurrentUrl(this.router);
	}
}
