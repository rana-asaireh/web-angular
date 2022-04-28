import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobDetailsItem } from '@shared/models/internal-database.model';
import { EmployeeJobDetailsFormModalComponent } from './employee-job-details-form-modal/employee-job-details-form-modal.component';
@Component({
	selector: 'hyr-employee-job-details-form',
	templateUrl: './employee-job-details-form.component.html',
	styleUrls: ['./employee-job-details-form.component.scss'],
})
export class EmployeeJobDetailsFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() jobDetailsItems: JobDetailsItem[] = [];
	jobDetailsItemToEdit!: JobDetailsItem;
	public tableCollapsed = false;

	modalOptions: NgbModalOptions = {
		ariaLabelledBy: 'modal-basic-title',
		centered: true,
		scrollable: true,
		size: 'xl',
		animation: true,
		windowClass: 'modal-dialog-scrollable w-100 text-capitalize',
		backdrop: 'static',
	};

	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	ngOnInit(): void {}

	onEdit(index: number): void {
		this.jobDetailsItemToEdit = this.jobDetailsItems[index];
		this.showFormModal(true);
	}

	onDelete(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_item_confirmation');
		modal.result.then(
			() => {
				if (this.jobDetailsItemToEdit === this.jobDetailsItems[index]) {
				}
				this.jobDetailsItems.splice(index, 1);
			},
			() => {},
		);
	}

	showFormModal(isEditMode: boolean): void {
		const modal = this.modalService.open(EmployeeJobDetailsFormModalComponent, this.modalOptions);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		modal.componentInstance.jobDetailsItems = this.jobDetailsItems;
		if (isEditMode) {
			modal.componentInstance.jobDetailsItemToEdit = this.jobDetailsItemToEdit;
		}
	}
}
