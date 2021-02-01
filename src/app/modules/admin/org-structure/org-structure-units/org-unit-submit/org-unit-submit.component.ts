import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringManagerDocs, OrgStructureDocs } from 'src/app/shared/models/org-structure';
import { OrgStructureService } from '../../service/org-structure.service';
import { OrgStructureUnitsService } from '../services/org-structure-units.service';

@Component({
	selector: 'hyr-org-unit-submit',
	templateUrl: './org-unit-submit.component.html',
	styleUrls: ['./org-unit-submit.component.scss'],
})
export class OrgUnitSubmitComponent implements OnInit {
	modal: NgbActiveModal;
	form: NgForm | null = null;
	organizationList: OrgStructureDocs | null = null;
	hiringManagersList: HiringManagerDocs[] | null = null;
	levelUnits: any;

	constructor(
		public activeModal: NgbActiveModal,
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.orgStructureService.getAll(1000).subscribe(
			data => {
				this.organizationList = data;
			},
			() => {},
		);
		this.orgStructureUnitsService.getHiringManager(1000).subscribe(
			data => {
				this.hiringManagersList = data;
			},
			() => {},
		);
		this.orgStructureUnitsService.getLevelUnits(1000).subscribe(
			data => {
				this.organizationList = data;
			},
			() => {},
		);
	}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}
	formSubmitted(): void {}

	onSubmit(): void {
		this.closeModal();
	}
	closeModal(): void {
		if (this.form) {
			this.form.control.markAllAsTouched();
			if (!this.form.invalid) {
				const formData = this.form.value;
				this.modal.close(formData);
			}
		}
	}
}
