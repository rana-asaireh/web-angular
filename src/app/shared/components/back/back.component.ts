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
	@Input() url: { link?: string; id?: string } = {
		link: '',
		id: '',
	};

	ngOnInit(): void {}

	goBack(): void {
		if (this.url.link) {
			if (this.url.id) {
				// this line uses a dynamic URL for ex: '/admin/talent-acquisition/application/',jobPost?._id where jobPost_id is a variable
				this.router.navigate([this.url.link, this.url.id]);
			} else {
				// this line checks for a standard string url ex:admin/man-power-plan?selected-tab=published_jobs
				this.router.navigateByUrl(this.url.link);
			}
		} else {
			this.location.back();
		}
	}
}
