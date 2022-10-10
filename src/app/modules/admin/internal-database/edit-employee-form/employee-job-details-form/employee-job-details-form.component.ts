import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobDetailsItem } from '@shared/models/internal-database.model';
import { InternalDatabaseService } from '../../service/internal-database.service';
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
	public tableCollapsed = false;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private internalDatabaseService: InternalDatabaseService,
	) {}

	ngOnInit(): void {}

	onEdit(index: number): void {
		this.showFormModal(true, index);
	}

	onDelete(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_item_confirmation');
		modal.result.then(
			() => {
				this.jobDetailsItems.splice(index, 1);
			},
			() => {},
		);
	}

	showFormModal(isEditMode: boolean, indexOfItemForEdit: number = 0): void {
		const modal = this.modalService.open(
			EmployeeJobDetailsFormModalComponent,
			this.internalDatabaseService.getModalConfigOptions(),
		);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		if (isEditMode) {
			modal.componentInstance.indexOfItemForEdit = indexOfItemForEdit;
			modal.componentInstance.selectedItemForEdit = this.jobDetailsItems[indexOfItemForEdit];
		}
		modal.result.then(result => {
			if (result.editMode) {
				this.jobDetailsItems[result.indexOfItemForEdit] = result.data;
			} else {
				this.jobDetailsItems.push(result.data);
			}
		});
	}
}
