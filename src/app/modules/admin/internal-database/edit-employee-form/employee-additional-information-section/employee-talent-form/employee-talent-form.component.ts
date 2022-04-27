import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SelectedTalent } from '@shared/models/internal-database.model';
import { EmployeeTalentFormModalComponent } from '../employee-talent-form-modal/employee-talent-form-modal.component';

@Component({
	selector: 'hyr-employee-talent-form',
	templateUrl: './employee-talent-form.component.html',
	styleUrls: ['./employee-talent-form.component.scss'],
})
export class EmployeeTalentFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedTalents: SelectedTalent[] = [];
	selectedTalentForEdit: SelectedTalent | undefined;
	public tableCollapsed = false;
	formEmpty = false;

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

	removeTalent(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_talent_confirmation');
		modal.result.then(
			() => {
				if (this.selectedTalentForEdit === this.selectedTalents[index]) {
				}
				this.selectedTalents.splice(index, 1);
			},
			() => {},
		);
	}

	onEditTalent(index: number): void {
		this.selectedTalentForEdit = this.selectedTalents[index];
		this.showFormModal(true);
	}

	showFormModal(isEditMode: boolean): void {
		const modal = this.modalService.open(EmployeeTalentFormModalComponent, this.modalOptions);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		modal.componentInstance.selectedTalents = this.selectedTalents;
		if (isEditMode) {
			modal.componentInstance.selectedTalentForEdit = this.selectedTalentForEdit;
		}
	}
}
