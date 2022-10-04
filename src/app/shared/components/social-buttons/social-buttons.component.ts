import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-social-buttons',
	templateUrl: './social-buttons.component.html',
	styleUrls: ['./social-buttons.component.scss'],
})
export class SocialButtonsComponent implements OnInit {
	@Input() url = '';
	@Input() jobPostId = '';

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
