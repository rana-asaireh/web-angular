import { Component, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { buttonSize } from '@shared/models/button.model';

@Component({
	selector: 'hyr-back',
	templateUrl: './back.component.html',
	styleUrls: ['./back.component.scss'],
})
export class BackComponent implements OnInit {
	constructor(private location: Location, private router: Router, private currentUserService: CurrentUserService) {}
	@Input() url: { link?: string; id?: string; query?: any } = {
		link: '',
		id: '',
		query: '',
	};
	currentLang = '';
	@Input() size: buttonSize = 'btn-md';

	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	goBack(): void {
		if (this.url.link) {
			if (this.url.id) {
				// ?selected-page=1&selected-stage=624c26d4f02738007650fd2c&country=624c26c2f027380076500515&city=624c26c2f027380076500964
				// this line uses a dynamic URL for ex: '/admin/talent-acquisition/application/',jobPost?._id where jobPost_id is a variable
				this.router.navigate([this.url.link, this.url.id], { queryParams: this.url.query });
			} else {
				// this line checks for a standard string url ex:admin/man-power-plan?selected-tab=published_jobs
				this.router.navigateByUrl(this.url.link);
			}
		} else {
			this.location.back();
		}
	}
}
