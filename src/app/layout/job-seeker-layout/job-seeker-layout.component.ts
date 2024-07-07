import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import * as url from 'url';
@Component({
	selector: 'hyr-job-seeker-layout',
	templateUrl: './job-seeker-layout.component.html',
	styleUrls: ['./job-seeker-layout.component.scss'],
})
export class JobSeekerLayoutComponent implements OnInit {
	currentUrl!: string;
	isProfileCompleted = false;
	constructor(public router: Router, private currentUserService: CurrentUserService) {}
	ngOnInit(): void {
		this.isProfileCompleted = this.currentUserService.isProfileCompleted();
		this.currentUrl = url.parse(this.router.url)?.pathname || '';
		this.router.events.subscribe(() => {
			this.currentUrl = url.parse(this.router.url)?.pathname || '';
		});
	}
}
