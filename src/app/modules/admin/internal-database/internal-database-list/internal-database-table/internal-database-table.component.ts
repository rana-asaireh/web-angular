import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';

@Component({
	selector: 'hyr-internal-database-table',
	templateUrl: './internal-database-table.component.html',
	styleUrls: ['./internal-database-table.component.scss'],
})
export class InternalDatabaseTableComponent implements OnInit {
	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	ngOnInit(): void {}

	onDelete(): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.delete_employee_confirmation');
		modal.result.then(
			() => {
				// delete
			},
			() => {},
		);
	}
}
