import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';
export enum ALERT_TYPES {
	SUCCESS = 'success',
	ERROR = 'danger',
}

@Component({
	selector: 'hyr-alert',
	templateUrl: './alert.component.html',
	styleUrls: ['./alert.component.scss'],
})
export class AlertComponent implements OnInit {
	@ViewChild('selfClosingAlert', { static: false }) selfClosingAlert: NgbAlert | undefined;
	public alertTypes = ALERT_TYPES;

	@Input() public message = '';
	@Input() public alertType: ALERT_TYPES = ALERT_TYPES.SUCCESS;
	@Input() public dismissible = false;

	ngOnInit(): void {
		setTimeout(() => {
			this.selfClosingAlert?.close();
		}, 5000);
	}
}
