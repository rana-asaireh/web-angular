import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { OrgStructure } from '@shared/models/org-structure';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-orgstructe-selection-modal',
	templateUrl: './orgstructe-selection-modal.component.html',
	styleUrls: ['./orgstructe-selection-modal.component.scss'],
})
export class OrgStructeSelectionModalComponent implements OnInit {
	@Output() formSubmit = new EventEmitter<any>();
	formGroup = new FormGroup({});
	orgStructDropdown!: Dropdown;
	selectedOrgStructId = '';
	isLoading = false;
	modalSchema: ModalWrapper = {
		title: 'others.orgstruct_selection',
		submitLabel: 'others.submit',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modal: NgbActiveModal,
		private orgStructureService: OrgStructureService,
	) {}

	ngOnInit(): void {
		this.isLoading = true;
		this.orgStructureService.getCurrentUserOrgStructures().subscribe((data: OrgStructure[]) => {
			this.orgStructDropdown = new Dropdown({
				key: 'orgStructDropdown',
				label: 'man_power_plan.org_structure',
				value: data?.[0]?._id,
				options:
					data?.map((value: any, index: any) => {
						return {
							id: index,
							key: value._id,
							value: value.name,
						};
					}) || [],
				validation: {
					required: true,
				},
				config: {
					isSearchable: true,
				},
			});
			this.selectedOrgStructId = this.orgStructDropdown.value as string;
			this.formGroup.addControl(
				'orgStructDropdown',
				this.inputsGenerator.generateFormControl(this.orgStructDropdown),
			);
			this.isLoading = false;
		});
	}

	orgStructureChange(event: any): void {
		this.selectedOrgStructId = event?.id || '';
	}

	submitForm(): void {
		if (this.formGroup.valid) {
			this.modal.close(this.selectedOrgStructId);
			this.formSubmit.emit(this.selectedOrgStructId);
		}
	}
}
