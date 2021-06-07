import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-social-buttons',
	templateUrl: './social-buttons.component.html',
	styleUrls: ['./social-buttons.component.scss'],
})
export class SocialButtonsComponent implements OnInit {
	@Input() url = '';
	constructor(public router: Router, public modal: NgbActiveModal) {}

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
