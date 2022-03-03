import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
@Component({
	selector: 'hyr-list-card',
	templateUrl: './list-card.component.html',
	styleUrls: ['./list-card.component.scss'],
})
export class ListCardComponent implements OnInit {
	@Input() id?: any = null;
	@Input() label: any = null;
	@Input() canDelete = true;
	@Input() canEdit = true;
	@Input() canReorder = false;
	@Input() canRestore = false;
	@Input() deleted = false;
	@Input() canDownload = false;
	@Input() isActive = false;
	@Input() showActiveLabel = false;
	@Input() whiteBackGround = true;
	@Output() delete = new EventEmitter();
	@Output() edit = new EventEmitter();
	@Output() download = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
