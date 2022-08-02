import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as url from 'url';
@Component({
	selector: 'hyr-job-seeker-layout',
	templateUrl: './job-seeker-layout.component.html',
	styleUrls: ['./job-seeker-layout.component.scss'],
})
export class JobSeekerLayoutComponent implements OnInit {
	currentUrl!: string;
	constructor(public router: Router) {}
	ngOnInit(): void {
		this.currentUrl = url.parse(this.router.url)?.pathname || '';
		this.router.events.subscribe(() => {
			this.currentUrl = url.parse(this.router.url)?.pathname || '';
		});
	}
}
