import { Component, Input } from '@angular/core';

@Component({
	selector: 'hyr-picture-modal',
	templateUrl: './picture-modal.component.html',
	styleUrls: ['./picture-modal.component.scss'],
})
export class PictureModalComponent {
	@Input() imgSrc = '';
	constructor() {}
}
