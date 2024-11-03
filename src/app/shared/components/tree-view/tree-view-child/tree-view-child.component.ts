import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-tree-view-child',
	templateUrl: './tree-view-child.component.html',
	styleUrls: ['./tree-view-child.component.scss'],
})
export class TreeViewChildComponent {
	@Input() itemsList: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() toggleBtnClicked = new EventEmitter<any>();
	@Output() editBtnClicked = new EventEmitter<any>();
	@Output() deleteBtnClicked = new EventEmitter<any>();

	constructor() {}

	activateItemsRoute(id: string): void {
		const parentItem = document.querySelector(id) as HTMLElement;
		if (parentItem) {
			const childrenItems = parentItem.querySelector('.item-container') as HTMLElement;

			if (childrenItems) {
				childrenItems.style.backgroundColor = 'var(--primary-100)';
				const nameContainers = childrenItems.querySelectorAll<HTMLElement>('.name-container');

				nameContainers.forEach(nameContainer => {
					nameContainer.style.setProperty('background-color', 'var(--primary-100)', 'important');
					nameContainer.style.setProperty('color', 'var(--primary', 'important');
				});
			}
		}
	}

	unActivateItemsRoute(id: string): void {
		const parentItem = document.querySelector(id) as HTMLElement;
		if (parentItem) {
			const childrenItems = parentItem.querySelector('.item-container') as HTMLElement;

			if (childrenItems) {
				childrenItems.style.backgroundColor = '';
				const nameContainers = childrenItems.querySelectorAll<HTMLElement>('.name-container');

				nameContainers.forEach(nameContainer => {
					nameContainer.style.removeProperty('background-color');
					nameContainer.style.removeProperty('color');
				});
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
	getHiringApproversNames(list: Admin[]): string[] {
		return list.map(item => {
			return item.full_name;
		});
	}
}
