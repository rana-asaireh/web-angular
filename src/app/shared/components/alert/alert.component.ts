import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';
export enum ALERT_TYPES {
	SUCCESS = 'success',
}

@Component({
	selector: 'hyr-alert',
	templateUrl: './alert.component.html',
	styleUrls: ['./alert.component.scss'],
})
export class AlertComponent implements OnInit {
	@ViewChild('selfClosingAlert', { static: false }) selfClosingAlert: NgbAlert | undefined;
	public alertTypes = ALERT_TYPES;

	@Input() public successMessage: string = '';
	@Input() public alertType: ALERT_TYPES = ALERT_TYPES.SUCCESS;
	constructor() {}

	ngOnInit(): void {
		// this.alertType = this.alertTypes.SUCCESS;
		setInterval(() => {
			this.selfClosingAlert?.close();
		}, 5000);
	}
	OnChanges(): void {
		console.log('beeep');
	}
}
