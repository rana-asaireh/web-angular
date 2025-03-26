import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SearchEvent } from '@shared/models/dynamic-input.model';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { Dropdown } from '../form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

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
		closeLabel: 'others.cancel',
		isHeaderWithBorder: true,
		scrollable: false,
	};
	currentUserLanguage = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modal: NgbActiveModal,
		private orgStructureService: OrgStructureService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.isLoading = true;
		this.orgStructureService
			.getCurrentUserOrgStructures({ populate: false })
			.subscribe((data: OrgStructureDocs) => {
				this.orgStructDropdown = new Dropdown({
					key: 'orgStructDropdown',
					label: 'man_power_plan.org_structure',
					placeholder: 'others.enter_v2',
					value: data?.[0]?._id,
					options:
						data?.docs.map((orgStructure: OrgStructure, index: any) => {
							return {
								id: index,
								key: orgStructure._id,
								value: this.getFieldTranslation.transform(orgStructure),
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

	orgStructureSearch($event: SearchEvent): void {
		this.orgStructureService
			.getCurrentUserOrgStructures({ search: $event?.data?.term || '', populate: false })
			.subscribe((orgStructures: OrgStructureDocs) => {
				$event.input.options = orgStructures.docs.map((orgStructure: OrgStructure, index: number) => {
					return {
						id: index,
						key: orgStructure._id,
						value: this.getFieldTranslation.transform(orgStructure),
					};
				});
			});
	}

	submitForm(): void {
		if (this.formGroup.valid) {
			this.modal.close(this.selectedOrgStructId);
			this.formSubmit.emit(this.selectedOrgStructId);
		}
	}
}
