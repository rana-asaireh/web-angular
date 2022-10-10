import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CompensationAndBenefitItem } from '@shared/models/internal-database.model';
import { InternalDatabaseService } from '../../service/internal-database.service';
import { EmployeeCompensationAndBenefitFormModalComponent } from './employee-compensation-and-benefit-form-modal/employee-compensation-and-benefit-form-modal.component';
@Component({
	selector: 'hyr-employee-compensation-and-benefit-form',
	templateUrl: './employee-compensation-and-benefit-form.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form.component.scss'],
})
export class EmployeeCompensationAndBenefitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() compensationAndBenefitItems: CompensationAndBenefitItem[] = [];
	public cardsCollapsed = false;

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
				this.compensationAndBenefitItems.splice(index, 1);
			},
			() => {},
		);
	}

	showFormModal(isEditMode: boolean, indexOfItemForEdit: number = 0): void {
		const modal = this.modalService.open(
			EmployeeCompensationAndBenefitFormModalComponent,
			this.internalDatabaseService.getModalConfigOptions(),
		);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		if (isEditMode) {
			modal.componentInstance.indexOfItemForEdit = indexOfItemForEdit;
			modal.componentInstance.selectedItemForEdit = this.compensationAndBenefitItems[indexOfItemForEdit];
		}

		modal.result.then(result => {
			if (result.editMode) {
				this.compensationAndBenefitItems[result.indexOfItemForEdit] = result.data;
			} else {
				this.compensationAndBenefitItems.push(result.data);
			}
		});
	}
}
