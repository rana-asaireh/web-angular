import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit {
	constructor() {}

	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {}
}
