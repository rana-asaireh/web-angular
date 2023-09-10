import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { VisaManagementService } from '../../service/visa-management.service';
import { VisaDetailsComponent } from './visa-details/visa-details.component';

@Component({
	selector: 'hyr-visa-management-item',
	templateUrl: './visa-management-item.component.html',
	styleUrls: ['./visa-management-item.component.scss'],
})
export class VisaManagementItemComponent implements OnInit {
	@Input() visa!: VisaManagementItemGetModel;
	@Input() canDelete = false;
	@Input() canUpdate = false;
	@Output() visaDeleted = new EventEmitter<any>();
	primaryColor = '';

	constructor(
		private modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private visaManagementService: VisaManagementService,
	) {}

	ngOnInit(): void {
		this.primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary');
	}

	onDelete(restore: boolean): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		if (restore) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.visa_management.restore_visa_confirmation',
			);
		} else {
			// delete
			modal.componentInstance.body = this.translateService.instant(
				'settings.visa_management.delete_visa_confirmation',
			);
		}
		modal.result
			.then(
				() => {
					this.deleteVisa(this.visa._id, restore);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteVisa(id: string, restore: boolean): void {
		this.visaManagementService.deleteVisa(id, restore).subscribe(() => {
			if (restore) {
				this.toastService.show(
					this.translateService.instant('settings.visa_management.visa_restored_successfully'),
					{ classname: 'bg-success text-light' },
				);
			} else {
				// delete
				this.toastService.show(
					this.translateService.instant('settings.visa_management.visa_deleted_successfully'),
					{ classname: 'bg-success text-light' },
				);
			}
			this.visaDeleted.emit();
		});
	}

	openVisaDetailsModal(): void {
		const modal = this.modalService.open(VisaDetailsComponent, { centered: true });
		modal.componentInstance.visa = this.visa;
		modal.componentInstance.primaryColor = this.primaryColor;

		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
