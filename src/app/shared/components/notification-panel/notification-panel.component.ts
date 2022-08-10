import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-notification-panel',
	templateUrl: './notification-panel.component.html',
	styleUrls: ['./notification-panel.component.scss'],
})
export class NotificationPanelComponent implements OnInit {
	@Input() isNotificationPanelShown = false;
	@Output() showNotificationPanelClicked = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
