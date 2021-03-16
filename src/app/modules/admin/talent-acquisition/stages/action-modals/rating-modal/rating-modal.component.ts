import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-rating-modal',
	templateUrl: './rating-modal.component.html',
	styleUrls: ['./rating-modal.component.scss'],
})
export class RatingModalComponent implements OnInit {
	constructor() {}

	@Output() confirmRating = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {}
}
