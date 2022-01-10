import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-tree-view-child',
	templateUrl: './tree-view-child.component.html',
	styleUrls: ['./tree-view-child.component.scss'],
})
export class TreeViewChildComponent implements OnInit {
	@Input() itemsList: any;
	@Output() toggleBtnClicked = new EventEmitter<any>();
	@Output() editBtnClicked = new EventEmitter<any>();
	@Output() deleteBtnClicked = new EventEmitter<any>();

	constructor() {}

	ngOnInit(): void {}

	activateItemsRoute(id: string): void {
		const parentItem = document.querySelector(id) as HTMLElement;
		if (parentItem) {
			const childrenItems = parentItem.querySelector('.item-container') as HTMLElement;

			if (childrenItems) {
				childrenItems.style.backgroundColor = '#f0f5ff';
			}
		}
	}

	unActivateItemsRoute(id: string): void {
		const parentItem = document.querySelector(id) as HTMLElement;
		if (parentItem) {
			const childrenItems = parentItem.querySelector('.item-container') as HTMLElement;

			if (childrenItems) {
				childrenItems.style.backgroundColor = '#f4f7fc';
			}
		}
	}

	toggleItem($event: MouseEvent, item: any): void {
		$event.stopPropagation();

		// if already expanded
		if (item.children?.length) {
			item.children = [];
			this.toggleBtnClicked.emit({ item, expand: false });
		} else {
			this.toggleBtnClicked.emit({ item, expand: true });
		}
	}
}
