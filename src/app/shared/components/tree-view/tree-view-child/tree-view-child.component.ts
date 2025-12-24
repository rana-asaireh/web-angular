import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Admin } from '@shared/models/admin.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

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
	isApproverCycleForOfferRequisitionEnabled!: boolean;
	isJobVacancyApproverCycleEnabled!: boolean;
	websiteSettings!: WebsiteSettings;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();

		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		const {
			approver_cycle_for_offer_requisition,
			job_vacancy_approver_cycle_enabled,
		} = this.websiteSettingsService.getWebsiteSettings();
		this.isApproverCycleForOfferRequisitionEnabled = approver_cycle_for_offer_requisition;
		this.isJobVacancyApproverCycleEnabled = job_vacancy_approver_cycle_enabled;
	}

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
	getUsersFullNames(list: Admin[]): string[] {
		return list.map(item => {
			return item.full_name;
		});
	}
}
