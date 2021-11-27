import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-social-buttons-content',
	templateUrl: './social-buttons-content.component.html',
	styleUrls: ['./social-buttons-content.component.scss'],
})
export class SocialButtonsContentComponent implements OnInit {
	@Input() url = '';

	constructor() {}

	ngOnInit(): void {}

	getFacebookUrl(): string {
		return 'https://www.facebook.com/sharer/sharer.php?u=' + this.url;
	}

	getTwitterUrl(): string {
		return 'https://twitter.com/intent/tweet?url=' + this.url;
	}

	getLinkedinUrl(): string {
		return 'https://www.linkedin.com/sharing/share-offsite/?url=' + this.url;
	}
}
