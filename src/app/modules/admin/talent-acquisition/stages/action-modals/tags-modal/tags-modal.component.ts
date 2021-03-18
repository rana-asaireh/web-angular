import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-tags-modal',
	templateUrl: './tags-modal.component.html',
	styleUrls: ['./tags-modal.component.scss'],
})
export class TagsModalComponent implements OnInit {
	constructor() {}

	@Output() submitTags = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {}
}
