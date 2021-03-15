import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Folder } from '@shared/models/folder.model';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit {
	constructor() {}

	@Input() applicantId = '';
	@Input() folderList: Folder[] = [];
	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {
		console.log(this.applicantId);
		console.log(this.folderList);
	}
}
