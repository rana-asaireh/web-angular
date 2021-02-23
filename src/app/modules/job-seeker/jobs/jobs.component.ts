import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
	selector: 'hyr-root',
	templateUrl: './jobs.component.html',
	styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {
	constructor(public router: Router) {}
}
