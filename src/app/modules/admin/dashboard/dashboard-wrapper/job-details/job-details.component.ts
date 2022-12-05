import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DashboardModalComponent } from '@shared/components/dashboard-modal/dashboard-modal.component';

@Component({
	selector: 'hyr-job-details',
	templateUrl: './job-details.component.html',
	styleUrls: ['./job-details.component.scss'],
})
export class JobDetailsComponent implements OnInit {
	constructor(private modalRefrance: NgbModal) {}

	ngOnInit(): void {}

	openModal(): void {
		const modal = this.modalRefrance.open(DashboardModalComponent, { size: 'xl', centered: true });
		modal.componentInstance.title = 'request';
		modal.componentInstance.columns = ['test1', 'test2', 'test3'];
		modal.componentInstance.rows = [
			['rest1', 'rest2', { icon: 'visibility', isButton: true }],
			['rest4', 'rest5', 'rest6'],
		];
	}
}
