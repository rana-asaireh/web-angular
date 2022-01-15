import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
	selector: 'hyr-root',
	templateUrl: './jobs.component.html',
	styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {
	activeId = '/job-seeker/jobs';
	constructor(public router: Router) {
		this.activeId = router.url.split('?')[0];
	}
}
