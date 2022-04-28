import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CompensationAndBenefitItem } from '@shared/models/internal-database.model';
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
	compensationAndBenefitItemToEdit!: CompensationAndBenefitItem | undefined;
	public cardsCollapsed = false;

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
		this.compensationAndBenefitItemToEdit = this.compensationAndBenefitItems[index];
		this.showFormModal(true);
	}

	onDelete(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_item_confirmation');
		modal.result.then(
			() => {
				if (this.compensationAndBenefitItemToEdit === this.compensationAndBenefitItems[index]) {
					this.compensationAndBenefitItemToEdit = undefined;
				}
				this.compensationAndBenefitItems.splice(index, 1);
			},
			() => {},
		);
	}

	showFormModal(isEditMode: boolean): void {
		const modal = this.modalService.open(EmployeeCompensationAndBenefitFormModalComponent, this.modalOptions);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		modal.componentInstance.compensationAndBenefitItems = this.compensationAndBenefitItems;
		if (isEditMode) {
			modal.componentInstance.compensationAndBenefitItemToEdit = this.compensationAndBenefitItemToEdit;
		}
	}
}
