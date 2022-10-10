import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SelectedTalent } from '@shared/models/internal-database.model';
import { InternalDatabaseService } from '../../../service/internal-database.service';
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
	public tableCollapsed = false;
	formEmpty = false;

	constructor(
		private modalService: NgbModal,
		private translateService: TranslateService,
		private internalDatabaseService: InternalDatabaseService,
	) {}

	ngOnInit(): void {}

	removeTalent(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_talent_confirmation');
		modal.result.then(
			() => {
				this.selectedTalents.splice(index, 1);
			},
			() => {},
		);
	}

	onEditTalent(index: number): void {
		this.showFormModal(true, index);
	}

	showFormModal(isEditMode: boolean, indexOfItemForEdit: number = 0): void {
		const modal = this.modalService.open(
			EmployeeTalentFormModalComponent,
			this.internalDatabaseService.getModalConfigOptions(),
		);
		modal.componentInstance.form = this.form;
		modal.componentInstance.isEditMode = isEditMode;
		if (isEditMode) {
			modal.componentInstance.indexOfItemForEdit = indexOfItemForEdit;
			modal.componentInstance.selectedItemForEdit = this.selectedTalents[indexOfItemForEdit];
		}
		modal.result.then(result => {
			if (result.editMode) {
				this.selectedTalents[result.indexOfItemForEdit] = result.data;
			} else {
				this.selectedTalents.push(result.data);
			}
		});
	}
}
