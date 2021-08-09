import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-tree-view',
	templateUrl: './tree-view.component.html',
	styleUrls: ['./tree-view.component.scss'],
})
export class TreeViewComponent implements OnInit {
	@Input() itemsList: any;
	@Output() toggleBtnClicked = new EventEmitter<any>();
	@Output() editBtnClicked = new EventEmitter<any>();
	@Output() deleteBtnClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	itemClicked($event: any): void {
		this.toggleBtnClicked.emit($event);
	}
}
