import { Component, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-back',
	templateUrl: './back.component.html',
	styleUrls: ['./back.component.scss'],
})
export class BackComponent implements OnInit {
	constructor(private location: Location, private router: Router) {}
	@Input() URL: any[] = [];

	ngOnInit(): void {}

	goBack(): void {
		if (this.URL.length !== 0) {
			// this line checks for a standard string url ex:admin/man-power-plan?selected-tab=published_jobs
			if (this.URL.length === 1) {
				if (this.URL?.toString) {
					this.router.navigateByUrl(this.URL.toString());
				}
			} else {
				// this line uses a dynamic URL for ex: '/admin/talent-acquisition/application/',jobPost?._id where jobPost_id is a variable
				this.router.navigate(this.URL);
			}
		} else {
			this.location.back();
		}
	}
}
