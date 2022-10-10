import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SelectedSpecialtyItem } from '@shared/models/internal-database.model';
import { InternalDatabaseService } from '../../service/internal-database.service';
import { EmployeeSpecialtyFormModalComponent } from './employee-specialty-form-modal/employee-specialty-form-modal.component';

@Component({
	selector: 'hyr-employee-specialties-section',
	templateUrl: './employee-specialties-section.component.html',
	styleUrls: ['./employee-specialties-section.component.scss'],
})
export class EmployeeSpecialtiesSectionComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() specialtyItems: SelectedSpecialtyItem[] = [];
	public tableCollapsed = false;
	formEmpty = false;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private internalDatabaseService: InternalDatabaseService,
	) {}

	ngOnInit(): void {}

	removeItem(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'internal_database.remove_specialty_item_confirmation',
		);
		modal.result.then(
			() => {
				this.specialtyItems.splice(index, 1);
			},
			() => {},
		);
	}

	onEditItem(index: number): void {
		this.showFormModal(true, index);
	}

	showFormModal(isEditMode: boolean, indexOfItemForEdit: number = 0): void {
		const modal = this.modalService.open(
			EmployeeSpecialtyFormModalComponent,
			this.internalDatabaseService.getModalConfigOptions(),
		);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		if (isEditMode) {
			modal.componentInstance.indexOfItemForEdit = indexOfItemForEdit;
			modal.componentInstance.selectedItemForEdit = this.specialtyItems[indexOfItemForEdit];
		}
		modal.result.then(result => {
			if (result.editMode) {
				this.specialtyItems[result.indexOfItemForEdit] = result.data;
			} else {
				this.specialtyItems.push(result.data);
			}
		});
	}
}
