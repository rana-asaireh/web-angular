import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-shared-job-item',
	templateUrl: './shared-job-item.component.html',
	styleUrls: ['./shared-job-item.component.scss'],
})
export class SharedJobItemComponent implements OnInit {
	constructor(private router: Router) {}

	ngOnInit(): void {}

	uploadCV(): void {
		this.router.navigate(['agency/upload_cv']);
	}
}
