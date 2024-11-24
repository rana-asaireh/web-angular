import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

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
	isApproverCycleForOfferRequisitionEnabled!: boolean;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		const { approver_cycle_for_offer_requisition } = this.websiteSettingsService.getWebsiteSettings();
		this.isApproverCycleForOfferRequisitionEnabled = approver_cycle_for_offer_requisition;
	}

	itemClicked($event: any): void {
		this.toggleBtnClicked.emit($event);
	}
}
