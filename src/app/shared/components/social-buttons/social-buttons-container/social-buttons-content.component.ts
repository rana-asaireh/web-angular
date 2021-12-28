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
}
