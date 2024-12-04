import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-tree-view',
	templateUrl: './tree-view.component.html',
	styleUrls: ['./tree-view.component.scss'],
})
export class TreeViewComponent {
	@Input() itemsList: any;
	@Output() toggleBtnClicked = new EventEmitter<any>();
	@Output() editBtnClicked = new EventEmitter<any>();
	@Output() deleteBtnClicked = new EventEmitter<any>();

	itemClicked($event: any): void {
		this.toggleBtnClicked.emit($event);
	}
}
